import React, { useEffect, useMemo, useState } from 'react'
import { useLocation } from 'react-router'
import { Alert } from 'react-bootstrap'

import { useUser } from '@/UseContext/User'
import { MainBtn } from '@/components/components/Buttons/ButtonComp'
import FormDialog from '@/components/Modals/FormDialog'
import ReportsCard from '@/components/components/Cards/ReportsCard'
import JarCard from '@/components/components/Cards/JarCard'
import Modals from '@/components/Modals/Modals'
import CurrencySelect from '@/components/components/Select/CurrencySelect'

import { addJar, editJar, getJars, deleteJar, emptyJar, depositToJar } from '@/lib/Jars'
import { finishActionSuccess, setActionLoading } from '@/util/actionLoading'
import { handleAxiosError } from '@/util/handleAxiosError'
import { useCurrencies } from '@/hooks/useCurrencies'

import { FaPlus } from "react-icons/fa6";
import { IoWarningOutline } from "react-icons/io5";
function Pocket() {
    const location = useLocation()
    const currencies = useCurrencies()
    const { accountID: accountid } = useUser()
    const accountID =
        location.state?.accountID ||
        accountid ||
        null;

    const [formData, setFormData] = useState({
        jar_id: null,
        account_id: "",
        goal_name: "",
        target_amount: "",
        current_amount: "",
        currency: "",
        completed_at: "",
        description: "",
        status: "",
    })
    const [reports, setReports] = useState({
        "total_savings": "",
        "active": "",
        "completed": "",
    })

    const [depositForm, setDepositForm] = useState({
        jar_id: null,
        account_id: "",
        amount: "",
        currency: ""
    })


    const [activeJars, setActiveJars] = useState([])
    const [completedJars, setCompletedJars] = useState([])
    const [showModal, setShowModal] = useState(false)
    const [showDepositModal, setShowDepositModal] = useState(false);
    const [open, setOpen] = useState(false);


    const [isEdit, setIsEdit] = useState(false)
    const [isDelete, setIsDelete] = useState(false)

    const [jarToDelete, setJarToDelete] = useState(null)

    const [actionStatus, setActionStatus] = useState({
        "fetch": { loading: false, error: "" },
        "add": { loading: false, error: "" },
        "edit": { loading: false, error: "" },
        "delete": { loading: false, error: "" },
        "transfer": { loading: false, error: "" },
    });

    useEffect(() => {
        if (accountID) {
            fetchJars()
        }
    }, [accountID])


    // get all jars 
    const fetchJars = async () => {
        setActionLoading(setActionStatus, "fetch", true)

        try {
            const response = await getJars(accountID);
            if (response.data.success) {
                console.log(response.data)
                const activeJars = response.data.data.jars_active || [];
                const completedJars = response.data.data.jars_completed || [];
                setCompletedJars(activeJars)
                setActiveJars(completedJars)

                const totalSavings =
                    [...activeJars, ...completedJars].reduce(
                        (sum, jar) => sum + Number(jar.current_amount || 0),
                        0
                    )
                setReports({
                    total_savings: totalSavings,
                    active: activeJars.length,
                    completed: completedJars.length,
                })
            }
        }
        catch (err) {
            setActionLoading(setActionStatus, 'fetch', false, handleAxiosError(err))
        }
        finally {
            finishActionSuccess(setActionStatus, "fetch")
        }
    }

    // handle add jar click
    const handleOpenModal = () => {
        setIsEdit(false);
        setFormData({
            jar_id: null,
            account_id: accountID || "",
            goal_name: "",
            target_amount: "",
            current_amount: "",
            currency: "",
            completed_at: "",
            description: "",
            status: "",
        })
        setActionLoading(setActionStatus, "add", false, "")
        setShowModal(true)
    }

    // add new jar
    const addNewJar = async (e) => {
        e.preventDefault();
        setActionLoading(setActionStatus, "add", true)

        const payload = await buildJarPayload(formData, false);

        try {
            const response = await addJar(payload);
            if (response.data.success) {
                console.log(response.data)
                setShowModal(false);
                await fetchJars();
            }
        }
        catch (err) {
            setActionLoading(setActionStatus, 'add', false, handleAxiosError(err))
        }
        finally {
            finishActionSuccess(setActionStatus, "add")
        }
    }

    // handle edit click
    const handleEdit = (jarData) => {
        setFormData({
            jar_id: jarData.jar_id,
            account_id: accountID,
            goal_name: jarData.goal_name || "",
            target_amount: jarData.target_amount || "",
            description: jarData.description || "",
        });
        setIsEdit(true);
        setShowModal(true);
    };

    // Prepare data for edit function
    const buildJarPayload = (data, isEdit = false) => {
        const payload = {
            account_id: accountID || data.account_id,
            goal_name: data.goal_name,
            target_amount: data.target_amount,
            currency: data.currency,
            description: data.description,
        };
        if (isEdit) {
            payload.jar_id = data.jar_id;
        }

        Object.keys(payload).forEach(key => {
            if (payload[key] === "" || payload[key] === null || payload[key] === undefined) {
                delete payload[key];
            }
        });

        if (payload.target_amount) {
            payload.target_amount = Number(payload.target_amount);
        }

        return payload;
    };

    // edit jar
    const editJarFun = async (e) => {
        e.preventDefault();
        setActionLoading(setActionStatus, "edit", true)

        const payload = buildJarPayload(formData, true);
        try {
            const response = await editJar(payload);
            if (response.data.success) {
                console.log(response.data)
                setShowModal(false);
                setIsEdit(false);
                await fetchJars();
            }
        }
        catch (err) {
            setActionLoading(setActionStatus, 'edit', false, handleAxiosError(err))
        }
        finally {
            finishActionSuccess(setActionStatus, "edit")
        }
    }

    // handle delete / empty jar
    const handleDelete = (jarId, type) => {
        type === 'delete' ? setIsDelete(true) : setIsDelete(false)
        setJarToDelete(jarId);
        setActionLoading(setActionStatus, "delete", false, "")
        setOpen(true);
    }

    // delete / empty jar
    const deleteJarFun = async () => {
        if (!jarToDelete) {
            setOpen(false);
            return;
        }
        setActionLoading(setActionStatus, "delete", true)

        try {
            let response
            isDelete ?
                response = await deleteJar({ jar_id: jarToDelete, account_id: accountID }) :
                response = await emptyJar({ jar_id: jarToDelete, account_id: accountID })
            if (response.data.success) {
                console.log(response.data)
                setOpen(false);
                setJarToDelete(null);
                await fetchJars();
            }
        }
        catch (err) {
            setActionLoading(setActionStatus, 'delete', false, handleAxiosError(err))
        }
        finally {
            finishActionSuccess(setActionStatus, "delete")
        }
    }

    const handleOpenDepositModal = (jarId, currency) => {
        setDepositForm({
            jar_id: jarId,
            account_id: accountID,
            amount: "",
            currency: currency
        })
        setActionLoading(setActionStatus, "transfer", false, "")
        setShowDepositModal(true)
    }

    // Transfer money to jar
    const transferToJar = async (e) => {
        e.preventDefault();

        if (!depositForm.amount || Number(depositForm.amount) <= 0) {
            setActionLoading(setActionStatus, 'transfer', false, "Please enter a valid amount greater than 0")
            return;
        }

        if (!depositForm.jar_id) {
            setActionLoading(setActionStatus, 'transfer', false, "Jar ID is missing")
            return;
        }

        setActionLoading(setActionStatus, "transfer", true)

        const payload = {
            jar_id: depositForm.jar_id,
            account_id: depositForm.account_id || accountID,
            amount: Number(depositForm.amount),
            currency: depositForm.currency
        };

        try {
            const response = await depositToJar(payload);
            if (response.data.success) {
                console.log(response.data)
                setShowDepositModal(false);
                setDepositForm({
                    jar_id: null,
                    account_id: "",
                    amount: "",
                    currency: ""
                });
                await fetchJars();
            }
        }
        catch (err) {
            setActionLoading(setActionStatus, 'transfer', false, handleAxiosError(err))
        }
        finally {
            finishActionSuccess(setActionStatus, "transfer")
        }
    }

    // to find currency symbol
    const currencyMap = useMemo(() => {
        const map = {};
        currencies.forEach(c => {
            map[c.code] = c.symbol;
        });
        return map;
    }, [currencies]);


    const completedJarsHtml = completedJars?.map(jar => {
        return <JarCard
            key={jar.id}
            jar={{
                jar_id: jar.id,
                goal_name: jar.goal_name,
                target_amount: jar.target_amount,
                current_amount: jar.current_amount,
                completed_at: jar.completed_at?.split(' ')[0],
                description: jar.description,
                status: jar.status,
                currency: jar.currency,
                currencySymbol: currencyMap[jar.currency],
            }}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onEmpty={handleDelete}
            onDeposit={handleOpenDepositModal}
        />
    })

    const activeJarsHtml = activeJars?.map(jar => {
        return <JarCard
            key={jar.id}
            jar={{
                jar_id: jar.id,
                goal_name: jar.goal_name,
                target_amount: jar.target_amount,
                current_amount: jar.current_amount,
                completed_at: jar.completed_at?.split(' ')[0],
                description: jar.description,
                status: jar.status,
                currency: jar.currency,
                currencySymbol: currencyMap[jar.currency]
            }}
            onEdit={handleEdit}
            onDelete={handleDelete}
            onEmpty={handleDelete}
            onDeposit={handleOpenDepositModal}
        />
    })


    return (
        < >
            <div className='content flex flex-col gap-5'>

                {/* jars report */}
                {!actionStatus['fetch'].loading && actionStatus['fetch'].error === "" && (
                    <div className='grid md:grid-cols-[1fr_1fr] lg:grid-cols-[1fr_1fr_1fr_40px] items-start gap-3 lg:gap-5!  '>
                        <ReportsCard title="Total Savings :" amount={reports.total_savings} image="images/jar.png" className="flex-row items-center! gap-3" className2="flex-row items-center!" />
                        <ReportsCard title="Active Jars :" amount={reports.active} image="images/active.png" className="flex-row items-center! gap-3" className2="flex-row items-center!" />
                        <ReportsCard title="Completed Jars :" amount={reports.completed} image="images/completed.png" className="flex-row items-center! gap-3" className2="flex-row items-center!" />
                        <div className='flex items-center p-4 gap-4 lg:hidden'>
                            <MainBtn details={{ icon: <FaPlus />, classes: "main-btn self-center justify-self-center rounded-[50%]! py-6!", onclick: handleOpenModal }} />
                            <h4 className='text-text-primary! text-normal! mb-0'>Add new Pocket</h4>
                        </div>
                        <MainBtn details={{ icon: <FaPlus />, classes: "hidden! lg:block! main-btn self-center justify-self-center rounded-[50%]! py-6!", onclick: handleOpenModal }} />
                    </div>
                )}

                {/* jars list */}
                <div className='grid md:grid-cols-2 lg:grid-cols-3 gap-4'>
                    {!actionStatus['fetch'].loading && actionStatus['fetch'].error === "" && activeJarsHtml}
                    {!actionStatus['fetch'].loading && actionStatus['fetch'].error === "" && completedJarsHtml}
                    {!actionStatus['fetch'].loading && actionStatus['fetch'].error === "" && activeJars?.length === 0 && completedJars?.length === 0 && (
                        <div className="col-span-3 text-large text-center py-8 text-gray-500">
                            No jars found. Create your first jar!
                        </div>
                    )}
                </div>

                {actionStatus['fetch'].loading && <div className='flex justify-center size-full'><span className="loader">Load&nbsp;ng</span></div>}

                {actionStatus['fetch'].error && actionStatus['fetch'].error !== "" && (
                    <div className="text-red-500 text-large text-center py-4">{actionStatus['fetch'].error}</div>
                )}

                {/* add edit form */}
                {showModal && (
                    <FormDialog
                        open={showModal}
                        onClose={() => setShowModal(false)}
                        title={`${isEdit ? "Edit Jar" : "Add New Jar"}`}
                    >
                        {(isEdit && actionStatus.edit.error) || (!isEdit && actionStatus.add.error) && <Alert className='mb-10! text-small' key="danger" variant="danger">
                            {isEdit ? actionStatus.edit.error : actionStatus.add.error}
                        </Alert>
                        }

                        <form
                            onSubmit={isEdit ? editJarFun : addNewJar}
                            className="flex flex-col row-gap-4 modal-form "
                        >
                            <div className="flex items-center gap-3">
                                <label className="block mb-1">Title</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full border rounded p-2"
                                    value={formData.goal_name}
                                    onChange={(e) =>
                                        setFormData({ ...formData, goal_name: e.target.value })
                                    }
                                />
                            </div>
                            <div className="flex items-center gap-3">
                                <label className="block mb-1">Description</label>
                                <input
                                    type="text"
                                    required
                                    className="w-full border rounded p-2"
                                    value={formData.description}
                                    onChange={(e) =>
                                        setFormData({ ...formData, description: e.target.value })
                                    }
                                />
                            </div>
                            <div className="flex items-center gap-3">
                                <label className="block mb-1">Target Amount</label>
                                <input
                                    type="number"
                                    className="w-full border rounded p-2"
                                    value={formData.target_amount}
                                    onChange={(e) =>
                                        setFormData({ ...formData, target_amount: e.target.value })
                                    }
                                />
                            </div>
                            {/* SPY AED SAR USD EUR TRY KWD */}
                            {!isEdit && (
                                <CurrencySelect
                                    value={formData.currency}
                                    onChange={(value) => setFormData({ ...formData, currency: value })}
                                />
                            )}
                            <div className="flex justify-between mt-4">
                                <div className="flex gap-2 ml-auto">
                                    <button
                                        type="button"
                                        onClick={() => setShowModal(false)}
                                        className="cancel-btn"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={isEdit ? actionStatus.edit.loading : actionStatus.add.loading}
                                        className={`confirm-btn `}
                                    >
                                        {actionStatus.edit.loading || actionStatus.add.loading
                                            ? (isEdit ? "Saving Changes..." : "Adding Jar...")
                                            : (isEdit ? "Save Changes" : "Add Jar")}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </FormDialog>
                )}

                {showDepositModal && (
                    <FormDialog open={showDepositModal}
                        onClose={() => {
                            setShowDepositModal(false);
                            setDepositForm({
                                jar_id: null,
                                account_id: "",
                                amount: "",
                                currency: ""
                            });
                            setActionLoading(setActionStatus, "transfer", false, "")
                        }}
                        title={`Transfer Money To Jar `}
                    >
                        {actionStatus.transfer.error && <Alert className='mb-10! text-small' key="danger" variant="danger">
                            {actionStatus.transfer.error}
                        </Alert>
                        }

                        <form
                            onSubmit={transferToJar}
                            className="flex flex-col row-gap-4 modal-form "
                        >
                            <div className="flex items-center gap-3">
                                <label className="block mb-1">Amount</label>
                                <input
                                    type="number"
                                    min="0.01"
                                    step="0.01"
                                    required
                                    className="w-full border rounded p-2"
                                    value={depositForm.amount}
                                    onChange={(e) =>
                                        setDepositForm({ ...depositForm, amount: e.target.value })
                                    }
                                />
                            </div>
                            <div className="flex justify-between mt-4">
                                <div className="flex gap-2 ml-auto">
                                    <button
                                        type="button"
                                        onClick={() => setShowDepositModal(false)}
                                        className="cancel-btn"
                                    >
                                        Cancel
                                    </button>
                                    <button
                                        type="submit"
                                        disabled={actionStatus.transfer.loading}
                                        className={`confirm-btn `}
                                    >
                                        {actionStatus.transfer.loading
                                            ? "Transferring"
                                            : "Transfer Money"}
                                    </button>
                                </div>
                            </div>
                        </form>
                    </FormDialog>
                )}

                <Modals open={open}
                    icon={<IoWarningOutline className='stroke-(--bg-danger) fill-(--bg-danger)' />}
                    title={isDelete ? `Delete Jar` : `Empty Jar`}
                    content={isDelete ? `Are you sure you want to delete this jar` : `Are you sure you want to empty this jar`}
                    onClose={() => {
                        setOpen(false);
                        setJarToDelete(null);
                        setActionLoading(setActionStatus, "delete", false, "")
                    }}
                    onConfirm={deleteJarFun}
                    cancelText="Cancel"
                    confirmText={actionStatus.delete.loading
                        ? (isDelete ? "Deleting Jar..." : "Emptying Jar...")
                        : (isDelete ? "Delete Jar" : "Empty Jar")}
                    classname="bg-bg-danger! text-white"
                    modalError={actionStatus.delete.error}
                />
            </div>
        </ >
    )
}

export default Pocket
