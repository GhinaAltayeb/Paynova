import React, {
    useState,
    forwardRef,
    useImperativeHandle,
} from "react";

import { freezeAccount } from "@/lib/Accounts";
import { activateAccount, closeAccount } from "@/lib/AccountsManagement";
import { handleAxiosError } from "@/util/handleAxiosError";
import { IoWarningOutline } from "react-icons/io5";
import Modals from "@/components/Modals/Modals";

const AccountActionModal = forwardRef(
    ({ accountID, onStatusChange }, ref) => {
        const [action, setAction] = useState(null);
        const [loading, setLoading] = useState(false);
        const [error, setError] = useState("");

        useImperativeHandle(ref, () => ({
            openFreeze: () => setAction("freeze"),
            openClose: () => setAction("close"),
            openActivate: () => setAction("activate"),
            close: () => setAction(null),
        }));

        if (!action) return null;

        const isDanger = action === "freeze" || action === "close";

        const title =
            action === "freeze"
                ? "Freeze Account"
                : action === "close"
                    ? "Close Account"
                    : "Activate Account";

        const content =
            action === "freeze"
                ? "Freezing this account will temporarily stop all ongoing transactions, card payments and transfers."
                : action === "close"
                    ? "Closing this account will permanently stop all services. This action cannot be undone."
                    : "Activating this account will restore all banking services and transactions.";

        const confirmText = loading
            ? action === "freeze"
                ? "Freezing..."
                : action === "close"
                    ? "Closing..."
                    : "Activating..."
            : action === "freeze"
                ? "Freeze Account"
                : action === "close"
                    ? "Close Account"
                    : "Activate Account";

        const handleConfirm = async () => {
            setError("");
            setLoading(true);
            try {
                let response;

                if (action === "freeze") {
                    response = await freezeAccount(accountID);
                } else if (action === "close") {
                    response = await closeAccount(accountID);
                } else {
                    response = await activateAccount(accountID);
                }
                console.log(response.data)
                if (response.data.success) {
                    onStatusChange(
                        response.data.data.account_id,
                        response.data.data.status
                    );
                    setAction(null);
                }
            } catch (err) {
                setError(handleAxiosError(err));
            } finally {
                setLoading(false);
            }
        };

        return (
            <Modals
                open={!!action}
                icon={
                    <IoWarningOutline
                        className={
                            isDanger
                                ? "stroke-(--bg-danger) fill-(--bg-danger)"
                                : "stroke-[#B5F3C0] fill-[#B5F3C0]"
                        }
                    />
                }
                title={title}
                content={content}
                onClose={() => setAction(null)}
                onConfirm={handleConfirm}
                cancelText="Cancel"
                confirmText={confirmText}
                classname={isDanger ? "bg-bg-danger! text-white" : ""}
                loading={loading}
                modalError={error}
            />
        );
    }
);

export default AccountActionModal;
