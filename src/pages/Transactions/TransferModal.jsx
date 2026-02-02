import React, { useEffect, useState } from 'react'

import OtpInput from 'react-otp-input';
import { Alert } from 'react-bootstrap';
import { toast } from "sonner";

import { useUser } from '@/UseContext/User';
import Select from '@/components/components/Select/Select';
import FormDialog from '@/components/Modals/FormDialog'
import { Progress } from '@/components/ui/progress';
import CurrencySelect from '@/components/components/Select/CurrencySelect';

import { externalTransaction } from '@/lib/Transactions';
import { getCategories } from '../../lib/Transactions';
import { handleChange } from '@/util/handleInputChange';
import { handleAxiosError } from '@/util/handleAxiosError';
import { externalTransactionEmp } from '@/lib/TransactionsManagement';


function TransferModal({ open, onClose, formData, setFormData, onSuccess, accountNumInput = false, employee = false }) {
    const [step, setStep] = useState(1);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [categories, setCategories] = useState([]);
    const { accounts, setAccounts } = useUser();
    const [otp, setOtp] = useState('');

    useEffect(() => {
        getCategoriesFun()
    }, [])

    useEffect(() => {
        if (!open) {
            setStep(1)
            setOtp("")
            setError("")
        }
        setFormData((prev) => ({
            ...prev,
            from_account_number: prev?.from_account_number ?? "",
            to_account_number: prev?.to_account_number ?? "",
            currency: prev?.currency ?? "USD",
            amount: prev?.amount ?? "",
            note: prev?.note ?? "",
            pin: prev?.pin ?? "",
            category: prev?.category ?? "",
        }));
    }, [open]);


    // Prev and Next click logic
    const nextStep = () => setStep((prev) => prev + 1);
    const prevStep = () => setStep((prev) => prev - 1);

    // get Categories 
    const getCategoriesFun = async () => {
        try {
            const response = await getCategories()
            console.log(response.data)
            if (response.data.success) {
                setCategories(response.data.data)
            }
        } catch (err) {
            setError(handleAxiosError(err))
        }
    }

    const getCurrentLocation = () => {
        return new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(
                (pos) => resolve({
                    latitude: pos.coords.latitude,
                    longitude: pos.coords.longitude
                }),
                (error) => reject(error)
            );
        });
    }

    // handle form submission 
    const handleConfirm = async () => {
        if (!formData.to_account_number || !formData.amount || !otp) {
            toast.error("Please fill in required fields");
            return;
        }
        setLoading(true)
        setError("")

        try {
            const userLoc = await getCurrentLocation();
            console.log("Location:", userLoc);

            if (!userLoc) {
                toast.error("Geolocation not supported by your browser");
                return;
            }

            toast.loading("Processing transfer...");
            const submitData = {
                ...formData,
                ...userLoc,
                pin: otp,
                from_account_number: String(formData.from_account_number),
                to_account_number: String(formData.to_account_number),
            }
            const response = await externalTransaction(submitData)
            if (response.data.success) {
                toast.dismiss();
                toast.success("Transfer completed successfully!");
                onSuccess?.();
                onClose();
            }
        } catch (err) {
            if (err.code === 1) {
                alert("Please allow location access to continue");
            }

            else {
                setError(handleAxiosError(err))
            }

            toast.dismiss();
            // toast.error(err);
        }
        finally {
            setLoading(false)
        }
    }

    const handleConfirmEmp = async () => {
        if (!formData.to_account_number || !formData.amount) {
            toast.error("Please fill in required fields");
            return;
        }
        setLoading(true)
        setError("")

        try {
            toast.loading("Processing transfer...");
            const submitData = {
                ...formData,
                from_account_number: String(formData.from_account_number),
                to_account_number: String(formData.to_account_number),
            }
            const response = await externalTransactionEmp(submitData)
            if (response.data.success) {
                toast.dismiss();
                toast.success("Transfer completed successfully!");
                onSuccess?.();
                onClose();
            }
        } catch (err) {
            setError(handleAxiosError(err))
            toast.dismiss();
            // toast.error(err);
        }
        finally {
            setLoading(false)
        }
    };


    return (
        <FormDialog
            open={open}
            onClose={onClose}
            title="Transfer Money "
        >
            <Progress color="" value={(step / 5) * 100} className="bg-bg-grey mb-4" />

            {error && <Alert className='mb-10! text-small' key="danger" variant="danger">
                {error}
            </Alert>
            }

            <form
                onSubmit={employee ? handleConfirmEmp : handleConfirm}
                className="flex flex-col gap-4 p-2 modal-form"
            >
                {/* STEP 1 */}
                {step === 1 && (
                    <>
                        {accountNumInput ? (
                            <div className="flex items-center gap-3">
                                <label className="block mb-1">From Account</label>
                                <input
                                    type="text"
                                    name="from_account_number"
                                    value={formData.from_account_number}
                                    onChange={(e) => handleChange(e, "from_account_number", formData, setFormData)}
                                    required
                                    className="w-full border rounded p-2"
                                />
                            </div>
                        ) : (
                            <Select
                                label="From Account"
                                options={accounts}
                                name="from_account_number"
                                value={formData.from_account_number}
                                onChange={(val) => handleChange(val, "from_account_number", formData, setFormData)}
                                def="Select Source Account"
                            />
                        )}

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">To Account</label>
                            <input
                                type="text"
                                name="to_account_number"
                                value={formData.to_account_number}
                                onChange={(e) => handleChange(e, "to_account_number", formData, setFormData)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>
                        <CurrencySelect
                            value={formData.currency}
                            onChange={(val) => handleChange(val, "currency", formData, setFormData)}
                            disabled={loading}
                        />
                    </>
                )}

                {/* STEP 2*/}
                {step === 2 && (
                    <>
                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Amount</label>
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
                            <label className="block mb-1">Note</label>
                            <textarea
                                name="note"
                                value={formData.note}
                                onChange={(e) => handleChange(e, "note", formData, setFormData)}
                                rows="2"
                                className="w-full border rounded p-2"
                            />
                        </div>
                    </>
                )}

                {/* STEP 3 */}
                {step === 3 && categories.length > 0 && (
                    <div className="flex flex-col items-center gap-3 mt-6">
                        <label className="w-full! text-center text-lg font-medium text-gray-700 dark:text-gray-300">
                            You can help us to categorize your payments
                        </label>
                        <Select
                            options={categories || []}
                            name="category"
                            value={formData.category}
                            onChange={(val) => handleChange(val, "category", formData, setFormData)}
                            def="Select Category"
                            customeCss='w-1/2'
                        />
                    </div>
                )}

                {/* STEP 4 */}
                {step === 4 && !employee && (
                    <div className="flex flex-col items-center gap-3 mt-6">
                        <label className="w-full! text-center text-lg font-medium text-gray-700 dark:text-gray-300">
                            Enter your 4-digit PIN
                        </label>
                        <OtpInput
                            value={otp || ""}
                            name="pin"
                            onChange={setOtp}
                            className="rounded-2xl"
                            inputStyle="w-24! h-14! text-text-primary! text-center text-normal! font-semibold rounded-2xl border-2  bg-bg-grey!
                                            focus:border-accent-primary
                                            hover:border-accent-primary
                                            transition-all duration-200"
                            numInputs={4}
                            renderSeparator={<span className='m-2 text-normal text-accent-light'>-</span>}
                            renderInput={(props) => <input {...props} />}
                        />
                        <p className="text-samll text-gray-500 dark:text-gray-300">
                            Your PIN helps confirm secure transactions.
                        </p>
                    </div>

                )}

                {/* step 4  */}
                {step === (employee ? 4 : 5) && (
                    <div className="space-y-3">
                        <p className="text-normal! text-text-primary">
                            <strong>From:</strong> {formData.from_account_number}
                        </p>
                        <p className="text-normal! text-text-primary">
                            <strong>To:</strong> {formData.to_account_number}
                        </p>
                        <p className="text-normal! text-text-primary">
                            <strong>Amount:</strong> {formData.amount} {formData.currency}
                        </p>
                        <p className="text-normal! text-text-primary">
                            <strong>Note:</strong> {formData.note || "—"}
                        </p>
                        {formData.category &&
                            <p className="text-normal! text-text-primary">
                                <strong>Category:</strong> {formData.category || "—"}
                            </p>
                        }
                    </div>
                )}


                {/* Buttons */}
                <div className="flex justify-between mt-4">
                    <button
                        type="button"
                        onClick={step === 1 ? onClose : prevStep}
                        className="cancel-btn"
                    >
                        {step === 1 ? "Cancel" : "Back"}
                    </button>

                    {step < 5 ? (
                        <button
                            type="button"
                            onClick={nextStep}
                            className="confirm-btn"
                            disabled={
                                (step === 1 &&
                                    (!formData.from_account_number || !formData.to_account_number)) ||
                                (step === 2 && !formData.amount) ||
                                (step === 4 && !employee && otp.length !== 4)
                            }
                        >
                            Next
                        </button>
                    ) : (
                        <button type='button' onClick={() => employee ? handleConfirmEmp() : handleConfirm()} className="confirm-btn" disabled={loading}>
                            {loading ? "Processing..." : "Confirm Transfer"}
                        </button>
                    )}
                </div>
            </form>
        </FormDialog>
    )
}

export default TransferModal