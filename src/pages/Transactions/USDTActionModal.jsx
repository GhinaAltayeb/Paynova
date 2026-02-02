import React, {
    forwardRef,
    useImperativeHandle,
    useState,
} from "react";

import { Alert } from "react-bootstrap";
import { toast } from "sonner";

import FormDialog from "@/components/Modals/FormDialog";

import { handleAxiosError } from "@/util/handleAxiosError";
import { createPaymentUSDT, insertTrackId, withdrawUSDT } from "@/lib/Transactions";

const USDTActionModal = forwardRef(
    ({ accountID, onSuccess }, ref) => {
        const [open, setOpen] = useState(false);
        const [mode, setMode] = useState("buy"); // buy | sell | transfer
        const [loading, setLoading] = useState(false);
        const [error, setError] = useState("");

        const [formData, setFormData] = useState({
            amount: "",
            order_id: ""
        });

        /* expose imperative API */
        useImperativeHandle(ref, () => ({
            open: () => {
                setOpen(true);
            },
            close: () => setOpen(false),
        }));

        const resetForm = () => {
            setFormData({
                amount: "",
            });
            setError("");
        };

        const handleSubmit = async (e) => {
            e.preventDefault();
            setLoading(true);
            setError("");

            try {
                const response = await withdrawUSDT(formData);
                console.log(response.data)
                if (response.data.success) {
                    const { order_id, amount } = response.data.data

                    const res = await createPaymentUSDT({
                        order_id: order_id,
                        amount: amount
                    })

                    console.log(res.data)

                    const { payment_url, track_id } = res.data
                    
                    if(payment_url){
                        window.open(payment_url, "_blank", "noopener,noreferrer");
                    }

                    const insert = await insertTrackId({
                        track_id: track_id,
                        order_id: order_id
                    })

                    if(insert.data.success)
                    onSuccess()

                    setOpen(false);
                    resetForm();
                }
            } catch (err) {
                setError(handleAxiosError(err));
            } finally {
                setLoading(false);
            }
        };

        return (
            <FormDialog
                open={open}
                onClose={() => {
                    setOpen(false);
                    resetForm();
                }}
                title="USDT Actions"
            >
                <form
                    onSubmit={handleSubmit}
                    className="flex flex-col gap-4 p-2 modal-form"
                >
                    {error && (
                        <Alert variant="danger" className="text-small">
                            {error}
                        </Alert>
                    )}

                    {/* Mode Selector */}
                    {/* <RadioGroup
                        value={mode}
                        onValueChange={setMode}
                        className="flex"
                    >
                        <div className="flex items-center gap-2">
                            <RadioGroupItem value="buy" id="buy" />
                            <Label htmlFor="buy">Buy</Label>
                        </div>

                        <div className="flex items-center gap-2">
                            <RadioGroupItem value="sell" id="sell" />
                            <Label htmlFor="sell">Sell</Label>
                        </div>

                        <div className="flex items-center gap-2">
                            <RadioGroupItem value="transfer" id="transfer" />
                            <Label htmlFor="transfer">Transfer</Label>
                        </div>
                    </RadioGroup> */}

                    {/* Amount */}
                    <div className="flex items-center gap-3">
                        <label className="block mb-1">Amount</label>
                        <input
                            type="number"
                            value={formData.amount}
                            onChange={(e) =>
                                setFormData({ ...formData, amount: e.target.value })
                            }
                            required
                            className="w-full border rounded p-2"
                        />
                    </div>

                    {/* Transfer-only field */}
                    {/* {mode === "transfer" && (
                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Target Address</label>
                            <input
                                type="text"
                                value={formData.targetAccount}
                                onChange={(e) =>
                                    setFormData({
                                        ...formData,
                                        targetAccount: e.target.value,
                                    })
                                }
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>
                    )} */}

                    {/* Actions */}
                    <div className="flex justify-between mt-4">
                        <button
                            type="button"
                            className="cancel-btn"
                            onClick={() => {
                                setOpen(false);
                                resetForm();
                            }}
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            className="confirm-btn"
                            disabled={loading}
                        >
                            {loading
                                ? "Processing..."
                                : "Withdraw USDT"}
                        </button>
                    </div>
                </form>
            </FormDialog>
        );
    }
);

export default USDTActionModal;
