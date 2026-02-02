import React, { useState, useRef, useEffect } from "react";
import { FaBrain } from "react-icons/fa";
import { IoMdSend } from "react-icons/io";
import axios from "axios";
import TypingDots from "./TypingDots";
import { useUser } from "@/UseContext/User";
import Modals from "@/components/Modals/Modals";
import { IoWarningOutline } from "react-icons/io5";

/* ================= MOCK TOGGLE ================= */
const USE_MOCK = true;

/* ================= MOCK CHATBOT ================= */
const mockChatbot = async (message) => {
    await new Promise(res => setTimeout(res, 800));

    const lower = message.toLowerCase();

    if (lower.includes("payment")) {
        return {
            response: "READY_TO_EXECUTE",
            function_selected: "get-all-payments",
            provided_arguments: {}
        };
    }

    if (lower.includes("loan")) {
        return {
            response: "READY_TO_EXECUTE",
            function_selected: "get-all-loans-user",
            provided_arguments: {}
        };
    }

    if (lower.includes("jar")) {
        return {
            response: "READY_TO_EXECUTE",
            function_selected: "get_jars",
            provided_arguments: {}
        };
    }

    return {
        response: "I can help you with payments, loans, jars, and transfers. What would you like to do?"
    };
};

const mockExecute = async () => {
    await new Promise(res => setTimeout(res, 1000));
    return { success: true };
};

/* ================= COMPONENT ================= */
export default function ChatWidget() {
    const { accountID, accountNum } = useUser();

    const [open, setOpen] = useState(false);
    const [messages, setMessages] = useState([
        { sender: "bot", text: "Hello! How can I assist you today? 😊" }
    ]);
    const [input, setInput] = useState("");
    const [typing, setTyping] = useState(false);
    const chatEndRef = useRef(null);

    const FUNCTION_ID_REQUIREMENTS = {
        "get-all-payments": ["account_id"],
        "get_jars": ["account_id", "jar_id"],
        "get-all-loans-user": ["account_id"],
    };

    const [pendingAction, setPendingAction] = useState(null);
    const [selectOptions, setSelectOptions] = useState([]);
    const [selectField, setSelectField] = useState(null);
    const [awaitingConfirmation, setAwaitingConfirmation] = useState(false);



    const [showConfirmModal, setShowConfirmModal] = useState(false);
    const [showSelectModal, setShowSelectModal] = useState(false);

    /* ================= AUTO SCROLL ================= */
    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [messages, typing]);

    /* ================= STREAM TEXT ================= */
    const streamText = async (text) => {
        setTyping(true);
        let displayed = "";

        for (let i = 0; i < text.length; i++) {
            displayed += text[i];
            await new Promise(res => setTimeout(res, 20));
            setMessages(prev => [...prev.slice(0, -1), { sender: "bot", text: displayed }]);
        }
        setTyping(false);
    };

    /* ================= SEND MESSAGE ================= */
    const sendMessage = async () => {
        if (!input.trim()) return;

        const userMsg = { sender: "user", text: input };
        setMessages(prev => [...prev, userMsg]);
        setInput("");

        setMessages(prev => [...prev, { sender: "bot", text: "" }]);
        setTyping(true);

        try {
            const data = USE_MOCK
                ? await mockChatbot(userMsg.text)
                : (await axios.post("/api/chatbot", { message: userMsg.text })).data;

            if (data?.response === "READY_TO_EXECUTE") {
                setPendingAction({
                    function: data.function_selected,
                    params: data.provided_arguments
                });
                await continueAfterParamUpdate(data.function_selected, data.provided_arguments);
                return;
            }

            await streamText(data.response);

        } catch {
            setMessages(prev => [...prev, { sender: "bot", text: "Connection error." }]);
            setTyping(false);
        }
    };

    /* ================= FETCH SELECTION ================= */
    const fetchSelection = async (field) => {
        setSelectField(field);

        if (field === "account_id") {
            const updated = { ...pendingAction.params, account_id: accountID };
            setPendingAction(prev => ({ ...prev, params: updated }));
            await continueAfterParamUpdate(pendingAction.function, updated);
            return;
        }

        if (USE_MOCK) {
            if (field === "payment_id") {
                setSelectOptions([
                    { id: 1, title: "Electricity Bill" },
                    { id: 2, title: "Internet Subscription" },
                ]);
            }
            if (field === "jar_id") {
                setSelectOptions([
                    { id: 1, goal_name: "Vacation Fund" },
                    { id: 2, goal_name: "Emergency Savings" },
                ]);
            }
            if (field === "loan_id") {
                setSelectOptions([
                    { id: 1, loan_number: "LN-2024-01" },
                    { id: 2, loan_number: "LN-2024-02" },
                ]);
            }

            // setMessages(prev => [...prev, { sender: "bot", text: "Please select from the list below:" }]);
            setShowSelectModal(true);

            return;
        }
    };

    /* ================= CONTINUE FLOW ================= */
    const continueAfterParamUpdate = async (func, params) => {
        const required = FUNCTION_ID_REQUIREMENTS[func] || [];
        const missing = required.filter(id => !(id in params));

        if (missing.length > 0) {
            await fetchSelection(missing[0]);
            return;
        }

        await streamText("Do you want to confirm this action?");
        setAwaitingConfirmation(true);
        setShowConfirmModal(true);

    };

    /* ================= HANDLE SELECTION ================= */
    const handleSelection = async (id) => {
        const updated = { ...pendingAction.params, [selectField]: id };
        setPendingAction(prev => ({ ...prev, params: updated }));
        setSelectOptions([]);
        setSelectField(null);

        setMessages(prev => [...prev, { sender: "bot", text: "Selection saved." }]);
        await continueAfterParamUpdate(pendingAction.function, updated);
    };

    /* ================= CONFIRMATION ================= */
    const handleConfirmation = async (confirm) => {
        setAwaitingConfirmation(false);

        if (!confirm) {
            setMessages(prev => [...prev, { sender: "bot", text: "Action cancelled." }]);
            setPendingAction(null);
            return;
        }

        setMessages(prev => [...prev, { sender: "bot", text: "Executing action..." }]);

        try {
            USE_MOCK ? await mockExecute() : await axios.post("/api/execute", pendingAction);
            setMessages(prev => [...prev, { sender: "bot", text: "Action completed successfully ✅" }]);
        } catch {
            setMessages(prev => [...prev, { sender: "bot", text: "Action failed ❌" }]);
        }

        setPendingAction(null);
    };


    const confirmExecution = async () => {
        setShowConfirmModal(false);
        await handleConfirmation(true);
    };

    const cancelExecution = () => {
        setShowConfirmModal(false);
        handleConfirmation(false);
    };

    /* ================= UI ================= */
    return (
        <>
            {!open && (
                <button
                    onClick={() => setOpen(true)}
                    className="fixed bottom-5 right-5 size-24 rounded-full shadow-lg z-50"
                >
                    <img src="/images/chatBot.png" className="size-full rounded-full" />
                </button>
            )}

            {open && (
                <div className="fixed bottom-5 right-5 w-96 h-[300px] bg-white dark:bg-gray-900 shadow-xl rounded-xl flex flex-col overflow-hidden z-50 border dark:border-gray-700">

                    {/* Header */}
                    <div className="p-3 bg-accent-secondary! text-white flex justify-between items-center">
                        <h3 className="font-semibold mb-0!">AI Assistant</h3>
                        <button onClick={() => setOpen(false)} className="text-white text-3xl!">×</button>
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

                        {/* {awaitingConfirmation && (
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
                        )} */}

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

            {showConfirmModal && (
                <Modals
                    open={showConfirmModal}
                    icon={<IoWarningOutline className="fill-red-600" />}
                    title="Confirm Operation"
                    content="Are you sure you want to proceed with this action?"
                    onClose={cancelExecution}
                    onConfirm={confirmExecution}
                    cancelText="Cancel"
                    confirmText={typing ? "Processing..." : "Confirm"}
                    classname="bg-bg-danger! text-white"
                    loading={typing}
                />
            )}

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
                                    onClick={(item) => {
                                        handleSelection(item.id);
                                        setShowSelectModal(false);
                                    }}
                                    className="w-full text-left px-4 py-3 rounded-lg border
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
