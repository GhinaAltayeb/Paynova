import React, { useState, useRef, useEffect } from 'react'

import { toast } from 'sonner';

import { useUser } from '@/UseContext/User';
import MainCard from '@/components/components/Cards/MainCard'
import { MainBtn } from '@/components/components/Buttons/ButtonComp';
import CurrencySelect from '@/components/components/Select/CurrencySelect';
import { exchange, getRate } from '@/lib/Exchange';
import { handleAxiosError } from '@/util/handleAxiosError';

import { BsArrowDown, BsArrowUp } from "react-icons/bs";

function Exchange() {
    const [loading, setLoading] = useState(false)
    const [loading2, setLoading2] = useState(false)
    const [error, setError] = useState("")
    const { accountID } = useUser()

    const timeoutRef = useRef(null);

    const [formData, setFormData] = useState({
        fromCurrency: 'USD',
        toCurrency: 'EUR',
        fromAmount: '',
        toAmount: '',
        rate: ''
    });

    // get exchange rate of the entered inputs
    const handleGetRate = async (from, to, amount = formData.fromAmount) => {
        if (!amount || !from || !to) {
            setFormData(prev => ({ ...prev, toAmount: '', rate: '' }));
            return;
        }

        if (timeoutRef.current) {
            clearTimeout(timeoutRef.current);
        }

        timeoutRef.current = setTimeout(async () => {
            setError("")
            setLoading(true)
            try {
                const response = await getRate({
                    from_currency: from,
                    to_currency: to,
                    amount: amount
                })
                if (response.data.success) {
                    console.log('Rate API Response:', response.data)

                    setFormData(prev => ({
                        ...prev,
                        toAmount: response.data.data.converted_amount,
                        rate: response.data.data.rate
                    }));
                }
            }
            catch (err) {
                setError(handleAxiosError(err))
                setFormData(prev => ({ ...prev, toAmount: '', rate: '' }));
            }
            finally {
                setLoading(false);
            }
        }, 500);
    };

    // handleInputChange 
    const handleInputChange = (field, value) => {
        setFormData(prev => {
            const newData = { ...prev, [field]: value };

            if (field === 'fromAmount') {
                if (value && newData.fromCurrency && newData.toCurrency) {
                    handleGetRate(newData.fromCurrency, newData.toCurrency, value);
                } else {
                    newData.toAmount = '';
                    newData.rate = '';
                }
            }
            else if (field === 'fromCurrency' || field === 'toCurrency') {
                newData.toAmount = '';
                newData.rate = '';

                if (newData.fromAmount && newData.fromCurrency && newData.toCurrency) {
                    handleGetRate(newData.fromCurrency, newData.toCurrency, newData.fromAmount);
                }
            }

            return newData;
        });
    };

    //  swapCurrencies 
    const swapCurrencies = () => {
        const currentFromCurrency = formData.fromCurrency;
        const currentToCurrency = formData.toCurrency;
        const currentFromAmount = formData.fromAmount;

        setFormData(prev => ({
            ...prev,
            fromCurrency: currentToCurrency,
            toCurrency: currentFromCurrency,
            fromAmount: currentFromAmount,
            toAmount: '',
            rate: ''
        }));
        if (currentFromAmount) {
            setTimeout(() => {
                handleGetRate(currentToCurrency, currentFromCurrency, currentFromAmount);
            }, 0);
        }
    };

    // Exchange money
    const handleSubmit = async (e) => {
        e.preventDefault();

        if (!formData.fromAmount || !formData.toAmount) {
            setError("Please enter an amount to exchange");
            return;
        }

        setError("")
        setLoading2(true)
        try {
            const response = await exchange({
                from_currency: formData.fromCurrency,
                to_currency: formData.toCurrency,
                amount: formData.fromAmount,
                account_id: accountID,
            })
            if (response.data.success) {
                toast.success("Exchange successful")
                console.log('Exchange successful:', response.data)
                setFormData({
                    fromCurrency: 'USD',
                    toCurrency: 'EUR',
                    fromAmount: '',
                    toAmount: '',
                    rate: ''
                });
            }
        }
        catch (err) {
            setError(handleAxiosError(err))
            toast.error(handleAxiosError(err))
        }
        finally {
            setLoading2(false);
        }
    }

    useEffect(() => {
        return () => {
            if (timeoutRef.current) {
                clearTimeout(timeoutRef.current);
            }
        };
    }, []);

    return (
        < >
            <div className="content flex flex-col items-center gap-5">
                <img src="/public/images/exchange.png" className='size-2/3 md:size-1/3' alt="" />
                <div className="size-full md:size-2/3 ">
                    <MainCard>
                        <form
                            onSubmit={handleSubmit}
                            className="flex flex-col modal-form "
                        >
                            {error && (
                                <Alert className='mb-10! text-small' key="danger" variant="danger">
                                    {error}
                                </Alert>
                            )}

                            {/* From Section */}
                            <div className='mb-5'>
                                <label className="block mb-1 text-normal!">From</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <input
                                        type="number"
                                        placeholder='amount'
                                        required
                                        className="w-full border rounded p-2"
                                        value={formData.fromAmount}
                                        onChange={(e) => handleInputChange('fromAmount', e.target.value)}
                                        disabled={loading}
                                    />

                                    <CurrencySelect
                                        label=''
                                        value={formData.fromCurrency}
                                        onChange={(value) => handleInputChange('fromCurrency', value)}
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            <button
                                className='flex justify-center gap-0'
                                onClick={swapCurrencies}
                                type='button'
                                disabled={loading}
                            >
                                <BsArrowDown size={30} className='fill-[#3629B7] dark:fill-[#c9c7e8]' />
                                <BsArrowUp size={30} className='fill-[#FF4267]' />
                            </button>

                            {/* To Section */}
                            <div className='mb-5'>
                                <label className="block mb-1 text-normal!">To</label>
                                <div className="grid grid-cols-2 gap-3">
                                    <input
                                        type="text"
                                        placeholder='amount'
                                        readOnly
                                        className="w-full border rounded p-2 bg-gray-50"
                                        value={formData.toAmount || ''}
                                    />
                                    <CurrencySelect
                                        label=''
                                        value={formData.toCurrency}
                                        onChange={(value) => handleInputChange('toCurrency', value)}
                                        disabled={loading}
                                    />
                                </div>
                            </div>

                            {/* Exchange Rate */}
                            {formData.rate && (
                                <p className="text-medium! text-grey! mb-5 flex items-center gap-3 font-medium ">
                                    <span className='text-text-primary'>Currency Rate:</span>
                                    1 {formData.fromCurrency} = {formData.rate} {formData.toCurrency}
                                </p>
                            )}

                            {loading && (
                                <div className="mb-4 text-medium text-center text-accent-primary">
                                    Calculating exchange rate...
                                </div>
                            )}

                            <MainBtn
                                details={{
                                    title: loading2 ? "Exchanging..." : "Exchange",
                                    classes: "main-btn self-center",
                                    type: 'submit',
                                    disabled: loading2 || !formData.fromAmount || !formData.toAmount
                                }}
                            />
                        </form>
                    </MainCard>
                </div>
            </div>
        </ >
    )
}

export default Exchange