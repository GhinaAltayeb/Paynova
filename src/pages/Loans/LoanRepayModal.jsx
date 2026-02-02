import React, { useEffect, useState } from "react";
import FormDialog from "@/components/Modals/FormDialog";
import { toast } from "sonner";
import { handleChange } from "@/util/handleInputChange";
import { Alert } from "react-bootstrap";
import { repayForLoan } from "@/lib/Loans";
import { handleAxiosError } from "@/util/handleAxiosError";

function LoanRepayModal({ open, onClose, loan , remaining , onSuccess, setRowData }) {
    const [amount, setAmount] = useState(remaining || null);
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (open) {
            setAmount(remaining ?? "");
            setError("");
        }
    }, [remaining, open]);

    const handleRepay = async(e) => {
        e.preventDefault();
        setError("")
        setLoading(true)
        try {
            const response = await repayForLoan({loan_id:loan.id , amount:amount})
            if (response.data.success) {
                console.log(response.data)
                onClose();
                setRowData(prev =>
                    prev.map(row =>
                        row.id === response.data.data.repayment_id
                            ? {
                                ...row,
                                paid_amount:
                                    Number(row.paid_amount || 0) +
                                    Number(response.data.data.paid_amount),
                                status: Number(row.paid_amount || 0) + Number(response.data.data.paid_amount) === Number(row.amount) ?  "success" : row.status,
                                paid_at: new Date().toISOString(),
                            }
                            : row
                    )
                );
                onSuccess()
            }
        }
        catch (err) {
            setError(handleAxiosError(err))
        }
        finally {
            setLoading(false)
        }
    };

    
    return (
        <FormDialog open={open} onClose={onClose} title="Repay Loan">
            {error && <Alert className='mb-10! text-small' key="danger" variant="danger">
                Applying Failed : {error}
            </Alert>
            }
            <form onSubmit={handleRepay} className="flex flex-col gap-4 p-2 modal-form">
                <p className="text-normal text-text-primary  mb-0!">
                    <strong>Remaining:</strong> {loan.remaining || remaining} SYP
                </p>
                
                <div className="flex items-center gap-3">
                    <label className="block mb-1">Amount</label>
                    <input
                        type="number"
                        name="amount"
                        value={amount}
                        onChange={(e) => handleChange(e, "amount", amount, setAmount)}
                        required
                        className="w-full border rounded p-2"
                    />
                </div>

                <div className="flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="cancel-btn">
                        Cancel
                    </button>
                    <button type="submit" className="confirm-btn" disabled={loading}>
                        {loading ? "RePaying..." : "RePay"}
                    </button>
                </div>
            </form>
        </FormDialog>
    );
}

export default LoanRepayModal;
