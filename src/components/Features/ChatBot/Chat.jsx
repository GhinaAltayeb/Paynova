import React, { useState, useRef, useEffect } from "react";
import { FaBrain } from "react-icons/fa";
import { IoMdSend } from "react-icons/io";
import axios from "axios";
import TypingDots from "./TypingDots";
import { getLoans } from "@/lib/Loans";
import { useUser } from "@/UseContext/User";
import { getJars } from "@/lib/Jars";
import { getPayments } from "@/lib/Payments";
import Modals from "@/components/Modals/Modals";
import { IoWarningOutline } from "react-icons/io5";
import { provider } from "@/util/chatFrontendActions";
import { agentApi } from "@/lib/Api";
import { newChat, updateState } from "@/lib/ChatBot";
import { toast } from "sonner";
import { handleAxiosError } from "@/util/handleAxiosError";
import { useNavigate } from "react-router";

export default function Chat() {
    const navigate = useNavigate()
    const { accountID, accountNum, openChat: open, setOpenChat: setOpen, setChatState, chatState } = useUser()
    // const { openChat: open, setOpenChat: setOpen } = useState(false);

    const [messages, setMessages] = useState([
        { sender: "bot", text: "Hello! How can I assist you today? 😊" }
    ]);
    const [input, setInput] = useState("");
    const [typing, setTyping] = useState(false);
    const chatEndRef = useRef(null);

    // const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [showSelectModal, setShowSelectModal] = useState(false);

    const FUNCTION_ID_REQUIREMENTS = {
        "get_account": ["account_id"],

        "get-all-payments": ["account_id"],
        "create-payment": ["account_id"],
        "edit-payment": ["account_id", "calender_id"],
        "delete-payment": ["account_id", "payment_id"],

        "exchange-balance": ["account_id"],

        "freez-account": ["account_id"],
        "edit-account": ["account_id"],
        "get-transaction": ["account_id"],
        "external-transction": ["from_account_number"],

        "internal_transaction": ["account_id", "jar_id"],
        "get_jars": ["account_id"],
        "create_jar": ["account_id"],
        "empty-jar": ["jar_id"],
        "edit-jar": ["account_id", "jar_id"],
        "delete": ["account_id", "jar_id"],

        "get-all-loans-user": ["account_id"],
        "apply-loan": ["account_id"],
        "get-repayments": ["loan_id"],
        "repay": ["loan_id"],
    }

    const [pendingAction, setPendingAction] = useState(null);
    const [selectOptions, setSelectOptions] = useState([]);
    const [selectField, setSelectField] = useState(null);
    const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);

    const [loading, setLoading] = useState(false);
    const [confirmLoading, setConfirmLoading] = useState(false);
    const [isUpdated, setIsUpdated] = useState(false);

    // Auto-scroll
    const scrollToBottom = () => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    };

    useEffect(() => scrollToBottom(), [messages, typing]);


    const startNewChat = async () => {
        setLoading(true)
        try {
            const response = await newChat();
            console.log(response.data)
            if (response.data.success) {
                sessionStorage.setItem("openChat", "true");
                sessionStorage.setItem("chatState", JSON.stringify(response.data.data));
                setOpen(true)
                setChatState(response.data.data)
                setMessages([
                    { sender: "bot", text: "Hello! How can I assist you today? 😊" }
                ])
                setInput("")
            }
        }
        catch (err) {
            toast.error(handleAxiosError(err))
        }
        finally {
            setLoading(false)
        }
    }

    // Fake streaming effect (letter by letter typing)
    const streamText = async (text) => {
        setTyping(true);
        let displayed = "";

        for (let i = 0; i < text.length; i++) {
            displayed += text[i];
            await new Promise((res) => setTimeout(res, 20));

            setMessages(prev => {
                const last = prev[prev.length - 1];
                if (last?.sender === "bot") {
                    return [
                        ...prev.slice(0, -1),
                        { sender: "bot", text: displayed }
                    ];
                }
                return [...prev, { sender: "bot", text: displayed }];
            });
        }

        setTyping(false);
    }

    function normalizeAgentResponse(rawResponse) {
        console.log(rawResponse)
        if (typeof rawResponse === "string") {
            return {
                type: "chat",
                text: rawResponse
            };
        }

        if (
            typeof rawResponse === "object" &&
            rawResponse?.response?.startsWith("READY_TO_EXECUTE")
        ) {
            return {
                type: "action",
                response: rawResponse.response,
                function_selected: rawResponse.function_selected,
                provided_arguments: rawResponse.provided_arguments || {}
            };
        }

        return {
            type: "unknown",
            raw: rawResponse
        };
    }


    // on send message click
    const sendMessage = async () => {
        if (!input.trim()) return;

        const userMsgText = input;

        setMessages(prev => [
            ...prev,
            { sender: "user", text: userMsgText },
            { sender: "bot", text: "" }
        ]);

        setInput("");
        setTyping(true);

        try {
            const res = await agentApi.post("/chat", {
                message: userMsgText,
                state: chatState
            })

            const data = res.data;
            const normalized = normalizeAgentResponse(data.response);
            console.log(data.state)
            setChatState(data.state)
            sessionStorage.setItem("chatState", JSON.stringify(data.state));

            // const agent = data.response;
            console.log(data)
            try {
                await updateState({
                    state: data.state,
                    message: userMsgText,
                    response: normalized.response || normalized.text,
                    is_updated: data.isUpdated
                })
            } catch (err) {
                toast.error(handleAxiosError(err));
                return
            }

            if (normalized.type === "action") {
                const fn = provider(normalized.function_selected);

                if (!fn) {
                    await streamText("❌ Unknown operation requested.");
                    return;
                }

                const params = {
                    ...normalized.provided_arguments,
                    account_id: accountID
                };

                setPendingAction({
                    api: fn.api,
                    needed_args: fn.needed_args,
                    params,
                    url: fn.url || null
                });

                await continueAfterParamUpdate(fn.needed_args, params);
                return;
            }

            // 🟢 normal response
            if (normalized.type === "chat") {
                await streamText(normalized.text);
                return;
            }

        } catch (err) {
            setMessages((prev) => [
                ...prev,
                { sender: "bot", text: "Error connecting to server." }
            ]);
            setTyping(false);
        }
        finally {
            setTyping(false)
        }
    }

    function getMissingArgs(neededArgs, providedArgs) {
        return neededArgs.filter(
            arg => !(arg in providedArgs)
        );
    }

    // checking if there any required ids and show confirm modal if not
    const continueAfterParamUpdate = async (neededArgs, params) => {
        const missing = getMissingArgs(neededArgs, params);

        if (missing.length > 0) {
            await fetchSelection(missing[0]);
            return;
        }

        setTyping(false);
        setAwaitingConfirmation(true);
        // setShowConfirmModal(true);
    }

    // get the ids from user selections
    const fetchSelection = async (field) => {
        setSelectField(field);

        if (field === "from_account_number") {
            const updated = {
                ...pendingAction.params,
                from_account_number: accountNum
            }

            setPendingAction(prev => ({ ...prev, params: updated }));
            await continueAfterParamUpdate(pendingAction.needed_args, updated);
            return
        }

        // selection required
        let res
        if (field === "payment_id") {
            res = await getPayments(accountID);
            setSelectOptions(res.data.data);
        }
        if (field === "jar_id") {
            res = await getJars(accountID);
            setSelectOptions([...res.data.data.jars_active, ...res.data.data.jars_completed]);
        }
        if (field === "loan_id") {
            res = await getLoans(accountID);
            setSelectOptions(res.data.data);
        }

        // setMessages(prev => [
        //     ...prev,
        //     { sender: "bot", text: "يرجى الاختيار من القائمة التالية:" }
        // ]);
        setShowSelectModal(true);
    }

    // Handle user selection
    const handleSelection = async (id) => {
        const updated = {
            ...pendingAction.params,
            [selectField]: id
        };

        setPendingAction(prev => ({ ...prev, params: updated }));
        setShowSelectModal(false)
        setSelectOptions([]);
        setSelectField(null);

        setMessages(prev => [
            ...prev,
            { sender: "bot", text: "Selected successfully" }
        ]);

        await continueAfterParamUpdate(pendingAction.needed_args, updated);
    };

    
    //  handle confirmation
    const handleConfirmation = async (confirm) => {
        if (!pendingAction) return;

        setAwaitingConfirmation(false);

        if (!confirm) {
            setMessages(prev => [...prev, { sender: "bot", text: "The request is canceled" }]);
            setPendingAction(null);
            setAwaitingConfirmation(false);
            return;
        }

        setConfirmLoading(true);
        setMessages((prev) => [
            ...prev,
            { sender: "bot", text: "Processing..." }
        ]);

        try {
            const response = await pendingAction.api(pendingAction.params);
            console.log(response.data)
            
            if (pendingAction.url) navigate(pendingAction.url)
            setMessages((prev) => [
                ...prev,
                { sender: "bot", text: response?.data?.message }
            ])
        } catch (err) {
            setMessages(prev => [
                ...prev,
                {
                    sender: "bot",
                    text: handleAxiosError(err)
                }
            ]);
        }

        finally {
            setConfirmLoading(false);
            // setShowConfirmModal(false);
            setPendingAction(null);
            setAwaitingConfirmation(false);
        }
    }

    const renderConfirmationSummary = () => {
        if (!pendingAction) return null

        const { params } = pendingAction

        return (
            <div className="bg-yellow-100 p-3 rounded-lg text-normal text-gray-800">
                <p className="font-semibold text-danger mb-2">Please confirm the following action:</p>

                <ul className="space-y-1">
                    {Object.entries(params)
                        .filter(([key]) => key !== "account_id")
                        .map(([key, value]) => (
                            <li key={key} className="text-medium! text-text-primary">
                                <strong>{key.replaceAll("_", " ")}:</strong> {value}
                            </li>
                        ))}
                </ul>
            </div>
        )
    }

    const closeChat = () => {
        sessionStorage.setItem("openChat", "false");
        sessionStorage.removeItem("chatState");
        setOpen(false);
        setChatState(null);
    };

    return (
        <>
            {/* Floating Button */}
            {!open && (
                // <button
                //     onClick={() => setOpen(true)}
                //     className="size-24 fixed bottom-5 right-5 bg-accent-secondary! text-white p-4 rounded-full shadow-lg hover:scale-105 transition z-50"
                // >
                //     <FaBrain size={26} />
                //     {/* <img className="size-full" src="/images/chatbot2.png" alt="" /> */}
                // </button>
                <button
                    disabled={loading}
                    className="size-24 fixed bottom-5 right-5 rounded-full shadow-lg hover:scale-105 transition z-50 disabled:cursor-not-allowed"
                    onClick={startNewChat}
                >
                    <img src="/images/chatBot.png" alt="chatBot" className='size-full rounded-full' />
                </button>
            )}

            {/* Chat Window */}
            {open && (
                <div className="fixed bottom-5 right-5 w-96 h-[300px] bg-white dark:bg-gray-900 shadow-xl rounded-xl flex flex-col overflow-hidden z-50 border dark:border-gray-700">

                    {/* Header */}
                    <div className="p-3 bg-accent-secondary! text-white flex justify-between items-center">
                        <h3 className="font-semibold mb-0!">AI Assistant</h3>
                        <button
                            onClick={closeChat}
                            className="text-white text-3xl!"
                        >
                            ×
                        </button>
                    </div>

                    {/* Messages Area */}
                    <div className="flex-1 overflow-y-auto p-3 space-y-3 dark:bg-grey">
                        {messages.map((msg, idx) => (
                            <div
                                key={idx}
                                className={`flex items-start gap-2 ${msg.sender === "user" ? "justify-end" : "justify-start"
                                    }`}
                            >
                                {/* Bot avatar */}
                                {msg.sender === "bot" && (
                                    <div className="size-10 rounded-full bg-gray-300 flex items-center justify-center text-xl">
                                        🤖
                                    </div>
                                )}

                                {/* Message bubble */}
                                <div
                                    className={`px-3 py-2 max-w-[70%] rounded-lg text-small ${msg.sender === "user"
                                        ? "bg-accent-primary dark:bg-bg-dark-blue text-white"
                                        : "bg-gray-200 "
                                        }`}
                                >
                                    {msg.text}
                                </div>

                                {/* User avatar */}
                                {msg.sender === "user" && (
                                    <div className="size-10 rounded-full bg-accent-primary dark:bg-bg-dark-blue  flex items-center justify-center text-white">
                                        U
                                    </div>
                                )}
                            </div>
                        ))}

                        {/* {typing && <TypingDots />} */}
                        {typing && (
                            <div className="flex items-start gap-2">
                                <div className="size-10 rounded-full bg-gray-300 flex items-center justify-center text-xl">
                                    🤖
                                </div>

                                <div className="px-3 py-2 max-w-[70%] rounded-lg bg-gray-200">
                                    <TypingDots />
                                </div>
                            </div>
                        )}

                        {awaitingConfirmation && (
                            <div className="flex flex-col gap-3">
                                {renderConfirmationSummary()}

                                <div className="flex gap-2">
                                    <button
                                        onClick={() => handleConfirmation(true)}
                                        className="confirm-btn"
                                    >
                                        Confirm
                                    </button>
                                    <button
                                        onClick={() => handleConfirmation(false)}
                                        className="cancel-btn"
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        )}


                        {/* {selectOptions.length > 0 && (
                            <div className="flex flex-col gap-2">
                                {selectOptions.map(opt => (
                                    <button
                                        key={opt.id}
                                        onClick={() => handleSelection(opt.id)}
                                        className="bg-gray-300 px-3 py-1 rounded text-left"
                                    >
                                        {opt.title || opt.loan_number || opt.goal_name}
                                    </button>
                                ))}
                            </div>
                        )} */}

                        <div ref={chatEndRef} />
                    </div>

                    {/* Input Area */}
                    <div className="p-3 border-t dark:bg-grey dark:border-gray-300 flex items-center gap-2">
                        <input
                            type="text"
                            className="flex-1 px-3 py-2 rounded-lg border bg-gray-200 dark:border-gray-700 text-small! outline-none"
                            placeholder="Type a message..."
                            value={input}
                            onChange={(e) => setInput(e.target.value)}
                            onKeyDown={(e) => e.key === "Enter" && sendMessage()}
                            disabled={awaitingConfirmation}
                        />
                        <button
                            onClick={sendMessage}
                            className="bg-accent-secondary text-white p-2 rounded-lg"
                            disabled={awaitingConfirmation}
                        >
                            <IoMdSend size={20} />
                        </button>
                    </div>
                </div>
            )}


            {/* {showConfirmModal && (
                <Modals
                    open={showConfirmModal}
                    icon={<IoWarningOutline className="fill-red-600" />}
                    title="Confirm Operation"
                    content="Are you sure you want to proceed with this action?"
                    onClose={() => {
                        cancelExecution()
                    }}
                    onConfirm={() => {
                        confirmExecution()
                    }}
                    cancelText="Cancel"
                    confirmText={confirmLoading ? "Processing..." : "Confirm"}
                    classname="bg-bg-danger! text-white"
                    loading={confirmLoading}
                />
            )} */}


            {showSelectModal && (
                <Modals
                    open={showSelectModal}
                    title="Select an option"
                    onClose={() => {
                        setShowSelectModal(false);
                        setSelectOptions([]);
                    }}
                    cancelText="Cancel"
                    content={
                        <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto">
                            {selectOptions.map((item) => (
                                <button
                                    key={item.id}
                                    onClick={() => {
                                        handleSelection(item.id);
                                        setShowSelectModal(false);
                                    }}
                                    className="w-full text-left px-4 text-text-primary! py-3 rounded-lg border
                                    hover:bg-accent-primary hover:text-white transition"
                                >
                                    {item.title || item.goal_name || item.loan_number}
                                </button>
                            ))}
                        </div>
                    }
                />
            )}
        </>
    );
}
