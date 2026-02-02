import React, { useEffect, useState } from "react";
import FormDialog from "@/components/Modals/FormDialog";
import { toast } from "sonner";
import { applyLoan, getLoanTypes } from "@/lib/Loans";
import { handleAxiosError } from "@/util/handleAxiosError";
import Select from "@/components/components/Select/Select";
import { Listbox } from "@headlessui/react";
import { handleChange } from "@/util/handleInputChange";
import { Progress } from "@/components/ui/progress";
import { Alert } from "react-bootstrap";

function LoanRequestModal({ open, onClose, loanTypes, setLoans , onSuccess }) {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    // const { accountID, accountNum, } = useUser()

    const [formData, setFormData] = useState({
        account_id: "2",
        loan_type: "",
        amount: "",
        term_months: "",
        purpose: "",
    });

    const selectedType = loanTypes?.find(
        (t) => t.loan_type === formData.loan_type
    );

    const amount = Number(formData.amount) || 0;
    const months = Number(formData.term_months) || 1;

    const calculated = {
        interest_amount: 0,
        late_fee_amount: 0,
        total_payable: 0,
        monthly_payment: 0,
    };

    if (selectedType && amount > 0) {

        calculated.interest_amount = amount * selectedType.interest_value;
        calculated.late_fee_amount = amount * selectedType.late_fee_percentage;

        calculated.total_payable =
            amount + calculated.interest_amount;

        calculated.monthly_payment = calculated.total_payable / months;
    }

    useEffect(() => {
        if (!open) {
            setStep(1)
        }
    }, [open]);

    // Prev and Next click logic
    const nextStep = () => setStep((prev) => prev + 1);
    const prevStep = () => setStep((prev) => prev - 1);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true)
        setError("")
        try {
            const response = await applyLoan(formData)
            console.log(response.data)
            if (response.data.success) {
                console.log(response.data)
                onClose();
                toast.error(response.data.message || "Rejected");

                setLoans(prev => [...prev , response.data.data.loan])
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
        <FormDialog open={open} onClose={onClose} title="Request a Loan">
            <Progress color="" value={(step / 2) * 100} className="bg-bg-grey mb-4" />
            {error && <Alert className='mb-10! text-small' key="danger" variant="danger">
                Applying Failed : {error}
            </Alert>
            }

            <form onSubmit={handleSubmit} className="flex flex-col gap-4 p-2 modal-form">


                {step === 1 && (
                    <>
                        <Select
                            label="Loan Type"
                            value={formData.loan_type}
                            def="Select Type"
                            onChange={(val) => handleChange(val, "loan_type", formData, setFormData)}
                        >
                            {loanTypes?.map((type) => (
                                <Listbox.Option
                                    key={type.loan_type}
                                    value={type.loan_type}
                                    className={({ active }) =>
                                        `select-option cursor-pointer px-3 py-2 text-small ${active
                                            ? "bg-accent-primary text-white"
                                            : "bg-white dark:bg-bg-secondary text-gray-800 dark:text-gray-200"
                                        }`
                                    }
                                >
                                    <div className="flex items-center gap-2">
                                        <span>{type.loan_type}</span>
                                        <span className="text-grey text-small">{type.interest_value}% fee - {type.late_fee_percentage}% late fee</span>
                                    </div>
                                </Listbox.Option>
                            ))}
                        </Select>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Loan Amount</label>
                            <input
                                type="number"
                                name="amount"
                                value={formData.amount}
                                onChange={(e) => handleChange(e, "amount", formData, setFormData)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Duration (months)</label>
                            <input
                                type="number"
                                name="term_months"
                                value={formData.term_months}
                                onChange={(e) => handleChange(e, "term_months", formData, setFormData)}

                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Purpose</label>
                            <textarea
                                name="purpose"
                                value={formData.purpose}
                                onChange={(e) => handleChange(e, "purpose", formData, setFormData)}
                                className="w-full border rounded p-2"
                            />
                        </div>
                    </>
                )}

                {(step === 2 && selectedType && amount > 0) && (
                    <div className="space-y-3">
                        <p className="text-normal text-text-primary">
                            <strong>Loan Amount:</strong> {amount.toLocaleString()} SYP
                        </p>

                        <p className="text-normal text-text-primary">
                            <strong>Interest Amount:</strong> {calculated.interest_amount.toLocaleString()} SYP ({selectedType.interest_value}%)
                        </p>

                        <p className="text-normal text-text-primary">
                            <strong>Late Fee:</strong> {calculated.late_fee_amount.toLocaleString()} SYP ({selectedType.late_fee_percentage}%)
                        </p>

                        <p className="text-normal text-text-primary">
                            <strong>Total Payable:</strong> {calculated.total_payable.toLocaleString()} SYP
                        </p>

                        <p className="text-normal text-text-primary">
                            <strong>Monthly Payment:</strong>
                            {" "}{calculated.monthly_payment.toLocaleString()} SYP
                        </p>
                    </div>
                )}


                < div className="flex justify-end gap-2">
                    <button
                        type="button"
                        onClick={step === 1 ? onClose : prevStep}
                        className="cancel-btn"
                    >
                        {step === 1 ? "Cancel" : "Back"}
                    </button>

                    {step < 2 ? (
                        <button
                            type="button"
                            onClick={(e) => {
                                e.preventDefault();
                                nextStep();
                            }}

                            className="confirm-btn"
                            disabled={
                                (step === 1 &&
                                    (!formData.amount || !formData.loan_type || !formData.term_months || !formData.purpose))
                            }
                        >
                            Next
                        </button>
                    ) : (
                        <button type="submit" className="confirm-btn" disabled={loading}>
                            {loading ? "Processing..." : "Apply Loan"}
                        </button>
                    )}
                </div>
            </form>
        </FormDialog >
    );
}

export default LoanRequestModal;
