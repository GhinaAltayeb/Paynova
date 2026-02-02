import React, { useEffect, useRef, useState } from 'react'
import { SwiperSlide } from 'swiper/react';

import { useUser } from '@/UseContext/User'
import { MainBtn, MainLink } from '@/components/components/Buttons/ButtonComp'
import { Separator } from "@/components/ui/separator"
import Modals from '@/components/Modals/Modals'
import CalendarComp from '@/components/Features/Calendar/CalendarComp'
import QRCodeGenerator from '@/components/Features/QRCode/QRCodeGenerator'
import SwiperComp from '@/components/components/SwiperComp/SwiperComp'
import QRCodeScanner from '@/components/Features/QRCode/QRCodeScanner'
import TransferModal from '../Transactions/TransferModal'
import { handleAxiosError } from '@/util/handleAxiosError'
import { freezeAccount, getAccount } from '@/lib/Accounts'
import AlertsPanel from '@/components/Features/Alert/AlertsPanel'
import USDTActionModal from '../Transactions/USDTActionModal'

import { BiTransfer } from "react-icons/bi";
import { MdOutlinePayments } from "react-icons/md";
import { BsQrCode } from "react-icons/bs";
import { PiHandWithdraw, PiHandDeposit } from "react-icons/pi";
import { IoLockClosedOutline, IoWarningOutline } from "react-icons/io5";
import { FaArrowUpLong } from "react-icons/fa6";
function HomePage() {
    const usdtModalRef = useRef();
    const [open, setOpen] = React.useState(false);
    const [showQR, setShowQR] = React.useState(false);
    const [showScanQR, setShowScanQR] = useState(false);

    const { accountID, accountName, accountNum, setAccountStatus, user } = useUser()
    const [account, setAccount] = useState({})
    const accountQr = {
        account_number: accountNum,
        name: accountName,
        currency: "SYR"
    };

    const [showTransfer, setShowTransfer] = useState(false);
    const [formData, setFormData] = useState({
        from_account_number: "",
        to_account_number: "",
        currency: "",
        amount: "",
        note: "",
        pin: "",
        category: ""
    });

    const [fetchLoading, setFetchLoading] = useState(false);
    const [fetchError, setFetchError] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const alerts = [
        {
            id: "account-frozen",
            type: "danger",
            title: "Account Frozen",
            message: "Your account is currently frozen. Transfers are disabled.",
        },
        {
            id: "loan-due",
            type: "warning",
            title: "Loan Payment Due",
            message: "Your next loan repayment is due in 3 days.",
        },
        {
            id: "security-tip",
            type: "info",
            title: "Security Reminder",
            message: "Enable 2FA for better account protection.",
        },
    ];

    useEffect(() => {
        console.log(accountID)
        if (accountID) {
            fetchAccount()
        }
    }, [accountID])

    // Freeze Account
    const freezAccountFun = async (accountID) => {
        setError("")
        setLoading(true)
        try {
            const response = await freezeAccount(accountID)
            if (response.data.success) {
                setAccountStatus('frozen')
                setOpen(false)
                fetchAccount()
            }
        }
        catch (err) {
            setError(handleAxiosError(err))
        }
        finally {
            setLoading(false);
        }
    }

    // fetch account details
    const fetchAccount = async () => {
        setFetchLoading(true)
        setFetchError("")

        try {
            const response = await getAccount(accountID)
            if (response.data.success) {
                console.log(response.data)
                console.log(response.data.data.balances)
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


    return (
        <>
            <h1 className='dark:text-amber-600 mb-4 capitalize text-text-primary!'>Hello{`, ${user.first_name || ""} ! Your account status is :`} <span className={`${account.status === 'frozen' ? 'text-danger' : 'text-[#70CE48]'}`}>{account.status || ''}</span> </h1>
            <div className='content flex flex-col gap-6'>
                <div className="grid grid-cols-1 xl:grid-cols-[1fr_25%] gap-6 items-stretch">
                    {/* <div className='flex flex-col gap-5'> */}

                    {/* balance card */}
                    <div className='main-card flex flex-col row-gap-3 h-full'>
                        <h3 className='main-title'>Total Available Balance</h3>
                        <div className='w-full flex justify-center h-[150]'>
                            <div className='w-full max-w-[700px] overflow-hidden'>
                                {fetchLoading && <div className='flex justify-center items-end size-full'><span className="loader">Load&nbsp;ng</span></div>}

                                {fetchError && fetchError !== "" && (
                                    <div className="text-red-500 text-large text-center py-4">{fetchError}</div>
                                )}

                                {account && !fetchLoading && !fetchError && (
                                    <SwiperComp className="balance-swiper" navigation={true} size={1} sizeSM={1}>
                                        {Object.entries(account?.balances || {}).map(([currencyCode, amount], i) => {
                                            const [whole, decimal] = amount.split('.');

                                            return (
                                                <SwiperSlide key={i}>
                                                    <div className='flex flex-col justify-center row-gap-1 bg-bg-grey py-10 px-3 rounded-custom'>
                                                        <span className='flex flex-col row-gap-3 md:flex-row md:justify-center md:items-center text-6xl text-text-primary font-semibold'>
                                                            <div>
                                                                {whole}
                                                                {decimal && <span>.{decimal}</span>}
                                                            </div>
                                                            <span className='text-4xl text-accent-primary ms-3'>{currencyCode}</span>
                                                        </span>
                                                        <div className='flex justify-between'>
                                                            <div className='text-small text-text-dark flex gap-2'><span className='text-[#70CE48] flex items-center'><FaArrowUpLong />+3.2%</span> this month</div>
                                                            <span className='text-text-dark text-small'>Last updated : 2h ago</span>
                                                        </div>
                                                    </div>
                                                </SwiperSlide>
                                            )
                                        })
                                        }
                                    </SwiperComp>
                                )}
                            </div>
                        </div>
                        <Separator className="my-3" />
                        <div className='flex flex-col md:flex-row justify-center gap-2'>
                            <MainBtn details={{ title: "Transfer", classes: "main-btn", icon: <BiTransfer />, onclick: () => setShowTransfer(true) }} />
                            <MainBtn details={{ title: "Receive", classes: "main-btn ", icon: <MdOutlinePayments />, onclick: () => setShowQR(true) }} />
                            <MainBtn details={{ title: "QR Pay", classes: "main-btn ", icon: <BsQrCode />, onclick: () => setShowScanQR(true) }} />
                            <MainBtn details={{ title: "Withdraw USDT", classes: "main-btn ", icon: <PiHandWithdraw />, onclick: () => usdtModalRef.current.open() }} />
                        </div>
                    </div>

                    {/* Security Alerts */}
                    <div className="main-card flex flex-col justify-between gap-3 h-full">
                        <h3 className={`main-title`}>
                            Security Alert & Control
                        </h3>
                        <p className=' text-grey text-normal'>If your cards or phone are lost/stolen, you can immediately FREEZE  your accounts and cards by single button click.</p>
                        <MainLink details={{
                            title: "Manage security settings & alerts",
                            path: "/",
                            classes: "text-medium text-text-primary! "
                        }} />
                        <MainBtn details={{
                            title: "Freeze Account",
                            classes: "main-btn danger-btn",
                            icon: <IoLockClosedOutline />,
                            onclick: () => {
                                setError("")
                                setOpen(true)
                            }
                        }} />
                    </div>
                </div>


                {/* savings card
                        <div className='main-card flex flex-col row-gap-3'>
                            <h3 className='main-title'>Saving Goals & Jars</h3>
                            <div className='flex gap-4'>
                                <div className='jar-card flex flex-col gap-2'>
                                    <h5 className='text-normal! text-text-dark!'>New Phone</h5>
                                    <span className='text-grey text-small'>Target: <span className='text-text-dark'>1100$</span></span>
                                    <Progress color="" value={33} />
                                </div>
                                <div className='jar-card flex flex-col gap-2'>
                                    <h5 className='text-normal! text-text-dark!'>New Phone</h5>
                                    <span className='text-grey text-small'>Target: <span className='text-text-dark'>1100$</span></span>
                                    <Progress value={80} />
                                </div>
                            </div>
                            <Separator className="my-7" />
                            <div className='flex flex-wrap gap-2'>
                                <MainLink details={{ title: "Create New Goal", classes: "outline-btn", icon: <MdOutlineAddCircleOutline />, path: "" }} />
                            </div>
                        </div> */}


                <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr] xl:grid-cols-[2fr_1fr_25%] gap-6 items-stretch">
                    {/* Recent Alerts */}
                    <div className="h-full">
                        <AlertsPanel alerts={alerts} />
                    </div>

                    {/* upcoming payement calendar */}
                    <div className="h-full">
                        <CalendarComp />
                    </div>
                </div>

                {/* freez card modal */}
                {open && (
                    <Modals open={open}
                        icon={<IoWarningOutline className='stroke-(--bg-danger) fill-(--bg-danger)' />}
                        title="Freeze All Cards?"
                        content="Freezing your card will temporarily stop all ongoing transactions, card payments and transfers. You can unfreeze it anytime by visiting one of our branches."
                        onClose={() => setOpen(false)}
                        onConfirm={() => freezAccountFun(accountID)}
                        cancelText="Cancel"
                        confirmText={loading ? "Freezing Account..." : "Freeze Account"}
                        classname="bg-bg-danger! text-white"
                        loading={loading}
                        modalError={error}
                    />
                )}

                {/* MY QR code  */}
                <QRCodeGenerator
                    account={accountQr}
                    open={showQR}
                    onClose={() => setShowQR(false)}
                />

                {/* QR Scanner */}
                <QRCodeScanner
                    open={showScanQR}
                    onClose={() => setShowScanQR(false)}
                    onSuccess={(scannedData) => {
                        setFormData({
                            to_account_number: scannedData.account_number,
                            currency: scannedData.currency,
                            amount: "",
                            note: ""
                        });
                        setShowScanQR(false);
                        setShowTransfer(true);
                    }}
                />

                {/* Transfer modal */}
                <TransferModal
                    open={showTransfer}
                    onClose={() => {
                        setShowTransfer(false)
                        setFormData({
                            from_account_number: "",
                            to_account_number: "",
                            currency: "",
                            amount: "",
                            note: "",
                            pin: "",
                            category: ""
                        })
                    }}
                    formData={formData}
                    setFormData={setFormData}
                    onSuccess={fetchAccount}
                />

                <USDTActionModal
                    ref={usdtModalRef}
                    accountID={accountID}
                    onSuccess={fetchAccount}
                />
            </div>
            {/* </div> */}
        </ >
    )
}

export default HomePage
