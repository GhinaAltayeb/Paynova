import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router';
import {
    Card,
    Badge,
    Alert
} from 'react-bootstrap';
import { Toaster, toast } from 'sonner';

import MainCard from '@/components/components/Cards/MainCard';
import { MainBtn } from '@/components/components/Buttons/ButtonComp';
import { InfoCard } from '@/pages/UserProfile/UserProfile';
import CurrencySelect from '@/components/components/Select/CurrencySelect';
import AccountActionModal from './AccountActionModal';

import { deposit, withdraw } from '@/lib/AccountsManagement';
import { getAccount } from '@/lib/Accounts';
import { editAccount } from '../../../lib/AccountsManagement';
import { handleChange } from '@/util/handleInputChange';
import { handleAxiosError } from '@/util/handleAxiosError';

import {
    FaCreditCard,
    FaUser,
    FaMoneyBillWave,
    FaHistory,
    FaCalendarAlt,
    FaLock,
    FaUnlock,
    FaEdit,
    FaSave,
    FaTimes,
    FaWallet,
    FaInfoCircle,
    FaCheckCircle,
    FaTimesCircle,
    FaBan
} from 'react-icons/fa'
import { MdAccountBalance } from "react-icons/md";
import { GrTransaction } from "react-icons/gr";
import { BiSolidBank } from "react-icons/bi";
import { PiHandWithdraw, PiHandDeposit } from "react-icons/pi";

import '../Dashboard.css'
const AccountDetails = () => {
    const modalRef = useRef();
    const location = useLocation();
    const { accountID } = location.state || {};
    const [account, setAccount] = useState({})

    const [isDeposit, setIsDeposit] = useState(false)
    const [formData, setFormData] = useState({
        account_id: accountID,
        amount: '',
        currency: ''
    })

    const [activeTab, setActiveTab] = useState('overview');
    const [isEditing, setIsEditing] = useState(false);
    const [editedAccount, setEditedAccount] = useState({ ...account })

    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [ fetchLoading, setFetchLoading] = useState(false);
    const [fetchError, setFetchError] = useState("");

    useEffect(() => {
        if (accountID) {
            getAccountDetailsFun()
        }
    }, [accountID])


    // Format date for display
    const formatDateForDisplay = (dateString) => {
        if (!dateString) return '----';

        const date = new Date(dateString);
        if (isNaN(date.getTime())) return dateString;

        return date.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    };

    // Format balance with currency symbol and commas
    const formatBalance = (amount, currency) => {
        if (!amount || amount === "0.00") return '0.00';

        const currencySymbols = {
            'SYP': '£S',
            'SAR': '﷼',
            'AED': 'د.إ',
            'KWD': 'د.ك',
            'USD': '$',
            'EUR': '€',
            'TRY': '₺'
        };

        const formattedAmount = parseFloat(amount).toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

        return `${currencySymbols[currency] || currency} ${formattedAmount}`;
    }

    const getAccountDetailsFun = async () => {
        setFetchError("")
        setFetchLoading(true)
        try {
            const response = await getAccount(accountID)
            console.log(response.data)
            if (response.data.success) {
                setAccount(response.data.data)
            }
        }
        catch (err) {
            setFetchError(handleAxiosError(err))
        }
        finally {
            setFetchLoading(false);
        }
    }

    // Start editing
    const startEditing = () => {
        setEditedAccount({ name: account.name });
        setIsEditing(true);
    };

    // Cancel editing
    const cancelEditing = () => {
        setEditedAccount({ name: account.name });
        setIsEditing(false);
        setError("")
        toast.info('Changes discarded');
    };

    // Save all edits
    const saveAllEdits = async () => {
        setLoading(true)
        setError("")
        if (!editedAccount.name.trim()) {
            toast.error('Account name is required');
            setLoading(false)
            return;
        }
        try {
            const response = await editAccount({
                account_id : accountID,
                name: editedAccount.name
            })
            console.log(response.data)
            if (response.data.success) {
                setAccount({ ...account, name: editedAccount.name });
                setIsEditing(false);
                toast.success('Account details updated successfully!');
            }
        }
        catch (err) {
            setError(handleAxiosError(err))
            toast.error(handleAxiosError(err));
        }
        finally {
            setLoading(false);
        }
    };

    // Account information sections
    const overviewInfo = [
        { field: "name", icon: <FaCreditCard />, label: "Account Name", value: account.name, editable: true },
        { field: "account_number", icon: <BiSolidBank />, label: "Account Number", value: account.account_number, editable: false },
        { field: "account_type", icon: <MdAccountBalance />, label: "Account Type", value: account.account_type, editable: false },
        { field: "status", icon: account.status === 'active' ? <FaCheckCircle /> : account.status === 'frozen' ? <FaBan /> : <FaTimesCircle />, label: "Status", value: account.status, editable: false },
    ];

    const balanceInfo = [
        { field: "SYP", icon: <FaMoneyBillWave />, label: "SYP Balance", value: formatBalance(account?.balances?.SYP_balance, 'SYP'), editable: false },
        { field: "USD", icon: <FaMoneyBillWave />, label: "USD Balance", value: formatBalance(account?.balances?.USD_balance, 'USD'), editable: false },
        { field: "EUR", icon: <FaMoneyBillWave />, label: "EUR Balance", value: formatBalance(account?.balances?.EUR_balance, 'EUR'), editable: false },
        { field: "SAR", icon: <FaMoneyBillWave />, label: "SAR Balance", value: formatBalance(account?.balances?.SAR_balance, 'SAR'), editable: false },
        { field: "AED", icon: <FaMoneyBillWave />, label: "AED Balance", value: formatBalance(account?.balances?.AED_balance, 'AED'), editable: false },
        { field: "KWD", icon: <FaMoneyBillWave />, label: "KWD Balance", value: formatBalance(account?.balances?.KWD_balance, 'KWD'), editable: false },
        { field: "TRY", icon: <FaMoneyBillWave />, label: "TRY Balance", value: formatBalance(account?.balances?.TRY_balance, 'TRY'), editable: false },
    ];

    const activityInfo = [
        { field: "created_at", icon: <FaHistory />, label: "Created Date", value: formatDateForDisplay(account.created_at), editable: false },
        { field: "updated_at", icon: <FaHistory />, label: "Last Updated", value: formatDateForDisplay(account.updated_at), editable: false },
        { field: "last_transaction_at", icon: <FaCalendarAlt />, label: "Last Transaction", value: formatDateForDisplay(account.last_transaction_at), editable: false },
        { field: "frozen_at", icon: <FaLock />, label: "Frozen Date", value: formatDateForDisplay(account.frozen_at), editable: false },
        { field: "frozen_by", icon: <FaUser />, label: "Frozen By", value: account.frozen_by || 'N/A', editable: false },
        { field: "closed_at", icon: <FaTimesCircle />, label: "Closed Date", value: formatDateForDisplay(account.closed_at), editable: false },
    ];


    // Status badge colors
    const getStatusBadge = (status) => {
        switch (status) {
            case 'active':
                return { bg: 'success', text: 'Active', icon: <FaCheckCircle /> };
            case 'frozen':
                return { bg: 'warning', text: 'Frozen', icon: <FaLock /> };
            case 'closed':
                return { bg: 'danger', text: 'Closed', icon: <FaTimesCircle /> };
            default:
                return { bg: 'secondary', text: status, icon: <FaInfoCircle /> };
        }
    };

    const statusBadge = getStatusBadge(account.status);

    // Deposit / Withdraw 
    const depositFun = async (e) => {
        e.preventDefault()
        setError("")
        setLoading(true)
        try {
            let response
            if (isDeposit) {
                response = await deposit(formData)
            } else {
                response = await withdraw(formData)
            }
            console.log(response.data)
            if (response.data.success) {
                const { currency, new_balance } = response.data.data;
                setAccount(prev => ({
                    ...prev,
                    balances: {
                        ...prev.balances,
                        [`${currency}_balance`]: new_balance,
                    },
                    updated_at: response.data.data.timestamp,
                }));
                setFormData({
                    account_id: account.id,
                    amount: '',
                    currency: ''
                })
                toast.success(`${isDeposit ? 'Deposit' : 'Withdraw'} Done Successfully`);
            }
        }
        catch (err) {
            setError(handleAxiosError(err))
        }
        finally {
            setLoading(false);
        }
    }

    return (
        < >
            <Toaster richColors position="top-right" />

            <div className="content flex flex-col gap-5 user-details">

                { fetchLoading && <div className='flex justify-center size-full'><span className="loader">Load&nbsp;ng</span></div>}

                {(fetchError && fetchError !== "" && ! fetchLoading) && (
                    <div className="text-red-500 text-large text-center py-4">{fetchError}</div>
                )}

                {/* Header Section */}
                {(! fetchLoading && fetchError === "") &&
                    <MainCard className="w-full">
                        <Card.Body className="flex flex-col md:flex-row items-center md:items-start! justify-between gap-y-7 text-center p-6">
                            {/* Action Buttons */}
                            {isEditing ? (
                                <div className='flex gap-2 self-end md:self-auto'>
                                    <MainBtn
                                        details={{
                                            title: loading ? 'saving' : 'save',
                                            disabled: loading,
                                            classes: 'main-btn confirm-btn text-medium!',
                                            icon: <FaSave />,
                                            onclick: saveAllEdits
                                        }}
                                    />
                                    <MainBtn
                                        details={{
                                            title: "Cancel",
                                            classes: 'main-btn cancel-btn text-medium!',
                                            icon: <FaTimes />,
                                            onclick: cancelEditing
                                        }}
                                    />
                                </div>
                            ) : (
                                <MainBtn
                                    details={{
                                        title: "Edit",
                                        classes: 'main-btn self-end md:self-auto text-medium!',
                                        icon: <FaEdit />,
                                        onclick: startEditing
                                    }}
                                />
                            )}

                            {/* Account Info Header */}
                            <div className="flex flex-col items-center gap-4">
                                {/* Account Icon */}
                                <div className="user-avatar mb-0">
                                    <FaCreditCard className='fill-bg-primary' size={40} />
                                </div>

                                {/* Account Info */}
                                <div className="flex flex-col items-center">
                                    <h1 className="text-text-primary! text-large! font-bold mb-2">
                                        {isEditing ? (
                                            <input
                                                type="text"
                                                value={editedAccount.name}
                                                onChange={(e) => setEditedAccount({ 'name': e.target.value })}
                                                className="input-class text-center"
                                                placeholder="Account Name"
                                            />
                                        ) : (
                                            account.name
                                        )}
                                    </h1>

                                    <div className="flex flex-col items-center gap-2">
                                        <p className="text-text-primary text-normal mb-2">
                                            {account.account_number}
                                        </p>

                                        <div className="flex gap-2">
                                            <Badge bg={statusBadge.bg} className="badge">
                                                {statusBadge.icon}
                                                {statusBadge.text}
                                            </Badge>

                                            <Badge bg="info" className="capitalize badge">
                                                {account.account_type}
                                            </Badge>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Action Buttons */}
                            <div className="flex flex-wrap gap-2 justify-center md:justify-end">
                                {account.status === 'active' && (
                                    <MainBtn
                                        details={{
                                            title: "Close",
                                            classes: 'main-btn danger-btn bg-red-600 hover:text-red-800 text-medium!',
                                            icon: <FaLock />,
                                            onclick: () => {
                                                modalRef.current.openClose();
                                            }
                                        }}
                                    />
                                )}

                                {account.status !== 'closed' && (
                                    <MainBtn
                                        details={{
                                            title: account.status === 'active' ? 'Freeze' : 'Activate',
                                            classes: `main-btn text-medium! ${account.status === 'active'
                                                ? 'warning-btn hover:text-amber-800'
                                                : 'bg-green-600! hover:text-green-800'}`,
                                            icon: <FaUnlock />,
                                            onclick: () =>
                                                account.status === 'active'
                                                    ? modalRef.current.openFreeze()
                                                    : modalRef.current.openActivate(),
                                        }}
                                    />
                                )}

                                {account.status === 'closed' && (
                                    <MainBtn
                                        details={{
                                            title: "Reopen Account",
                                            classes: 'main-btn text-medium! bg-green-600!',
                                            icon: <FaTimesCircle />,
                                            onclick: () => modalRef.current.openActivate(),
                                        }}
                                    />
                                )}

                            </div>
                        </Card.Body>
                    </MainCard>
                }


                {/* Edit Mode Banner */}
                {(isEditing && ! fetchLoading && fetchError === "") && (
                    <div className="edit-banner">
                        <div>
                            <strong className=' flex items-center gap-2'>
                                <FaEdit />
                                Edit Mode:
                            </strong>
                            <span>You are currently editing account details. Click "Save All" to apply changes or "Cancel" to discard.</span>
                        </div>
                    </div>
                )}

                {/* Navigation Tabs */}
                {(! fetchLoading && fetchError === "") &&
                    <MainCard>
                        <Card.Header className="border-b-0">
                            <nav className="flex space-x-1 overflow-x-auto">
                                {[
                                    { id: 'overview', label: 'Overview', icon: <FaInfoCircle className="me-2" /> },
                                    { id: 'balances', label: 'Balances', icon: <FaWallet className="me-2" /> },
                                    { id: 'activity', label: 'Activity', icon: <FaHistory className="me-2" /> },
                                    { id: 'Deposit/Withdraw', label: 'Deposit/Withdraw', icon: <GrTransaction className="me-2" /> },
                                ].map((tab) => (
                                    <button
                                        key={tab.id}
                                        onClick={() => setActiveTab(tab.id)}
                                        className={`flex items-center px-4 py-2 text-medium! font-small rounded-custom! transition-colors whitespace-nowrap ${activeTab === tab.id
                                            ? 'bg-text-secondary text-bg-primary!'
                                            : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                                            }`}
                                    >
                                        {tab.icon}
                                        {tab.label}
                                    </button>
                                ))}
                            </nav>
                        </Card.Header>

                        <Card.Body className="p-6">
                            {/* Overview Tab */}
                            {activeTab === 'overview' && (
                                <div className="grid md:grid-cols-2 gap-4">
                                    {overviewInfo.map((item, index) => (
                                        <InfoCard
                                            key={item.field}
                                            item={item}
                                            showBorder={overviewInfo.length > 2}
                                            isLast={index === overviewInfo.length - 1}
                                        />
                                    ))}
                                </div>
                            )}

                            {/* Balances Tab */}
                            {activeTab === 'balances' && (
                                <div className="grid md:grid-cols-2 gap-4">
                                    {balanceInfo.map((item, index) => (
                                        <InfoCard
                                            key={item.field}
                                            item={item}
                                            showBorder={balanceInfo.length > 2}
                                            isLast={index === balanceInfo.length - 1}
                                        />
                                    ))}
                                </div>
                            )}

                            {/* Deposit/Withdraw Tab */}
                            {activeTab === 'Deposit/Withdraw' && (
                                <form
                                    onSubmit={depositFun}
                                    className="grid md:grid-cols-2 gap-4 modal-form "
                                >
                                    {error && <Alert className='mb-10! text-small col-span-2' key="danger" variant="danger">
                                        {error}
                                    </Alert>
                                    }

                                    <div className='flex flex-col gap-4'>
                                        <div className="flex items-center gap-3">
                                            <label className="block mb-1">Amount</label>
                                            <input
                                                type="text"
                                                name="amount"
                                                value={formData.amount}
                                                onChange={(e) => handleChange(e, "amount", formData, setFormData)}
                                                required
                                                className="w-full border rounded p-2"
                                            />
                                        </div>
                                        <CurrencySelect
                                            value={formData.currency}
                                            onChange={(val) => setFormData({ ...formData, currency: val })}
                                        />
                                    </div>


                                    <div className='flex flex-col gap-4'>
                                        <MainBtn
                                            details={{
                                                title: loading && isDeposit ? "Processing..." : 'Deposit',
                                                disabled: loading && isDeposit,
                                                type: 'submit',
                                                classes: 'main-btn text-medium!',
                                                icon: <PiHandDeposit />,
                                                onclick: () => {
                                                    setIsDeposit(true)
                                                }
                                            }}
                                        />
                                        <MainBtn
                                            details={{
                                                title: loading && !isDeposit ? "Processing..." : 'Withdraw',
                                                disabled: loading && !isDeposit,
                                                type: 'submit',
                                                classes: 'main-btn text-medium!',
                                                icon: <PiHandWithdraw />,
                                                onclick: () => {
                                                    setIsDeposit(false)
                                                }
                                            }}
                                        />
                                    </div>
                                </form>
                            )}

                            {/* Activity Tab */}
                            {activeTab === 'activity' && (
                                <div className="grid md:grid-cols-2 gap-4">
                                    {activityInfo.map((item, index) => (
                                        <InfoCard
                                            key={item.field}
                                            item={item}
                                            showBorder={activityInfo.length > 2}
                                            isLast={index === activityInfo.length - 1}
                                        />
                                    ))}
                                </div>
                            )}
                        </Card.Body>
                    </MainCard>
                }

                <AccountActionModal
                    ref={modalRef}
                    accountID={accountID}
                    onStatusChange={(id, status) => {
                        setAccount(prev => ({
                            ...prev,
                            status,
                            ...(status === "frozen" && {
                                frozen_at: new Date().toISOString(),
                            }),
                            ...(status === "closed" && {
                                closed_at: new Date().toISOString(),
                            }),
                        }));
                    }}
                />


                {(! fetchLoading && fetchError === "") &&
                    <div className='flex items-center gap-3'>
                        <h3 className='text-text-primary! mb-0!'>For more details you can:</h3>
                        <div className='flex gap-3 justify-start items-center'>
                            <Link
                                to={`/transactions`}
                                state={{
                                    accountID: accountID,
                                    adminMode: true,
                                    returnUrl: '/account-details'
                                }}
                                className="main-btn text-decoration-none"
                            >
                                View Transactions
                            </Link>
                            <Link
                                to={`/loans`}
                                state={{
                                    accountID: accountID,
                                    adminMode: true,
                                    returnUrl: '/account-details'
                                }}
                                className="main-btn text-decoration-none"
                            >
                                View Loans
                            </Link>
                        </div>
                    </div>
                }
            </div>
        </ >
    );
};

export default AccountDetails;