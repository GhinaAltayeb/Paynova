import React, { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { Toaster } from "sonner";
import "sonner";
import { Alert } from "react-bootstrap";
import OTPInput from "react-otp-input";
import debounce from "lodash/debounce";

import { useUser } from "@/UseContext/User";
import { MainBtn } from "@/components/components/Buttons/ButtonComp";
import FormDialog from "@/components/Modals/FormDialog";
import Select from "@/components/components/Select/Select";
import DataTable from "@/components/components/DataTable/DataTable";
import DashReportCard from "@/components/components/Cards/DashReportCard";
import AccountActionModal from "./AccountActionModal";
import { createAccount, getAllAccounts } from "@/lib/AccountsManagement";
import { can } from "@/routes/ProtectedRoute";
import { handleChange } from "@/util/handleInputChange";
import { handleAxiosError } from "@/util/handleAxiosError";
import { formatSalary } from "@/util/format";
import { PERMISSIONS } from "@/util/permissions";

import { IoCloseOutline, IoLockOpenOutline } from "react-icons/io5";
import { MdOutlineSearch } from "react-icons/md";
import { FaUsers, FaUserCheck, FaUserPlus } from "react-icons/fa";
import { GiFrozenBlock } from "react-icons/gi";
import { FaPlus } from "react-icons/fa6";

function AllAccounts() {
    const navigate = useNavigate();
    const modalRef = useRef();

    const { user } = useUser()
    const isAdmin = can(user, PERMISSIONS.CREATE_ACCOUNT);
    const [accountID, setAccountID] = useState("")

    const [open, setOpen] = useState(false)
    const [newAccount, setNewAccount] = useState({
        national_number: "",
        name: "",
        account_type: "",
    })
    const [pin, setPin] = useState('')
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [pagination, setPagination] = useState({
        current_page: 1,
        per_page: 10,
        total: 0,
        last_page: 1,
    });
    const [filters, setFilters] = useState({});

    const [rowData, setRowData] = useState([]);
    const [colDefs] = useState([
        { field: "id", headerName: "ID", minWidth: 50, hide: true, colId: "id" },
        { field: "user_id", headerName: "User ID", minWidth: 50, hide: true, colId: "user_id" },
        {
            field: "account_number", headerName: "Account Number", filter: "agNumberColumnFilter",
            minWidth: 180, colId: "account_number", cellStyle: { color: 'var(--accent-primary)', fontWeight: "500" }
        },
        { field: "name", headerName: "Account Name", minWidth: 180, colId: "name" },
        { field: "type", headerName: "Account Type", minWidth: 180, colId: "type" },

        {
            field: "balances.SYP", headerName: "Balance (SYP)",
            filter: "agNumberColumnFilter", minWidth: 180, colId: "balances.SYP",
            valueFormatter: (params) => {
                if (!params.value) return '';
                return formatSalary(params.value)
            }
        },
        {
            field: "balances.USD", headerName: "Balance (USD)",
            filter: "agNumberColumnFilter", minWidth: 180, colId: "balances.USD",
            valueFormatter: (params) => {
                if (!params.value) return '';
                return formatSalary(params.value)
            }
        },
        {
            field: "balances.EUR", headerName: "Balance (EUR)",
            filter: "agNumberColumnFilter", minWidth: 180, colId: "balances.EUR",
            valueFormatter: (params) => {
                if (!params.value) return '';
                return formatSalary(params.value)
            }
        },
        {
            field: "balances.SAR", headerName: "Balance (SAR)",
            filter: "agNumberColumnFilter", minWidth: 180, colId: "balances.SAR",
            valueFormatter: (params) => {
                if (!params.value) return '';
                return formatSalary(params.value)
            }
        },
        {
            field: "balances.AED", headerName: "Balance (AED)",
            filter: "agNumberColumnFilter", minWidth: 180, colId: "balances.AED",
            valueFormatter: (params) => {
                if (!params.value) return '';
                return formatSalary(params.value)
            }
        },
        {
            field: "balances.KWD", headerName: "Balance (KWD)",
            filter: "agNumberColumnFilter", minWidth: 180, colId: "balances.KWD",
            valueFormatter: (params) => {
                if (!params.value) return '';
                return formatSalary(params.value)
            }
        },
        {
            field: "balances.TRY", headerName: "Balance (TRY)",
            filter: "agNumberColumnFilter", minWidth: 180, colId: "balances.TRY",
            valueFormatter: (params) => {
                if (!params.value) return '';
                return formatSalary(params.value)
            }
        },

        {
            field: "status", headerName: "Status", minWidth: 180, colId: "status",
            cellRenderer: (params) => (
                <div className="flex items-center justify-center w-full h-full" >
                    <span
                        className={`py-1.5 px-4 rounded-full ${params.data.status === 'active' ?
                            'bg-[#B5F3C0] text-green' :
                            params.data.status === 'frozen' ?
                                'bg-[#e6f7ff] text-[#0066cc]' :
                                'bg-[#eebab3] text-danger'
                            }`}
                        style={{ lineHeight: "normal" }}

                    >
                        {params.data.status}
                    </span>
                </div>
            ),
        },
        {
            headerName: "Actions",
            minWidth: 200,
            cellRenderer: (params) => (
                <div className="flex gap-2">
                    {/* Close Button - Show for active/frozen accounts */}
                    {(params.data.status === 'active') &&
                        can(user, PERMISSIONS.CLOSE_ACCOUNT) && (
                            <button
                                onClick={() => {
                                    setAccountID(params.data.id);
                                    modalRef.current.openClose();
                                }}

                                className="font-semibold text-red-600 hover:text-red-800 rounded text-normal px-3 py-1"
                                title="Close Account"
                            >

                                <IoCloseOutline className="size-9" />
                            </button>
                        )}

                    {/* Freeze/Activate Button - Show for active/frozen accounts */}
                    {params.data.status !== 'closed' && (
                        <button
                            onClick={() => {
                                setAccountID(params.data.id);
                                params.data.status === "active"
                                    ? modalRef.current.openFreeze()
                                    : modalRef.current.openActivate();
                            }}
                            className={`font-semibold px-3 py-1 rounded text-normal ${params.data.status === 'active'
                                ? 'text-amber-600 hover:text-amber-800'
                                : 'text-green-600 hover:text-green-800'
                                }`}
                            title={params.data.status === 'active' ? 'Freeze Account' : 'Activate Account'}
                        >
                            <img src={`${params.data.status === 'active' ? '/images/snowflake.png' : '/images/activate.png'}`} className="size-7" alt="" />
                        </button>
                    )}

                    {/* Reopen Button - Only for closed accounts */}
                    {params.data.status === 'closed' && can(user, PERMISSIONS.REOPEN_ACCOUNT) && (
                        <button
                            onClick={() => {
                                setAccountID(params.data.id);
                                modalRef.current.openActivate();
                            }}
                            className="font-semibold text-green-600 hover:text-green-800 rounded text-normal px-3 py-1"
                            title="Reopen Account"
                        >
                            <IoLockOpenOutline className="size-8 fill-green-600" />
                        </button>
                    )}

                    {/* View Button - Show for all statuses */}
                    <button
                        onClick={() => navigate('/account-details', { state: { accountID: params.data.id } })}
                        className="font-semibold text-blue-600 hover:text-blue-800 rounded text-normal px-3 py-1"
                        title="View Details"
                    >
                        <MdOutlineSearch className="fill-accent-light! size-9" />
                    </button>
                </div>
            )
        },
    ]);

    const [allColumns, setAllColumns] = useState(["account_number", "type", "name", "balances.SYP", "balances.USD", "balances.EUR", "balances.SAR",
        "balances.AED", "balances.KWD", "balances.TRY", "status"]);
    const [visibleColumns, setVisibleColumns] = useState(["account_number", "type", "name", "balances.SYP", "status"])
    const [hiddenColumns, setHiddenColumns] = useState(["balances.USD", "balances.EUR", "balances.SAR", "balances.AED", "balances.KWD", "balances.TRY"]);


    const dashboardCards = [
        {
            title: "Total Accounts",
            value: rowData.length,
            description: "All registered accounts",
            color: "blue",
            icon: <FaUsers size={22} />,
            change: "+12%",
        },
        {
            title: "Active Accounts",
            value: rowData.filter(u => u.status === "active").length,
            description: `${(
                (rowData.filter(u => u.status === "active").length / (rowData.length || 1)) *
                100
            ).toFixed(1)}% of total`,
            color: "green",
            icon: <FaUserCheck size={22} />,
        },
        {
            title: "Frozen Accounts",
            value: rowData.filter(u => u.status === "frozen").length,
            description: `${(
                (rowData.filter(u => u.status === "frozen").length / (rowData.length || 1)) *
                100
            ).toFixed(1)}% of total`,
            color: "blue",
            icon: <GiFrozenBlock size={22} />,
        },
        {
            title: "New This Month",
            value: 3,
            description: "Joined this month",
            color: "purple",
            icon: <FaUserPlus size={22} />,
        },
    ];

    const [fetchLoading, setFetchLoading] = useState(false);
    const [fetchError, setFetchError] = useState("");

    useEffect(() => {
        fetchAccounts(pagination.current_page)
    }, [pagination.current_page, pagination.per_page, filters])


    const handleFilterChange = useCallback(
        debounce((model) => {
            setFilters(model);
        }, 2000),
        []
    );

    // Fetch All Accounts
    const fetchAccounts = async (page = 1) => {
        setFetchLoading(true)
        setFetchError("")
        try {
            const response = await getAllAccounts(page, pagination.per_page, { filters })
            if (response.data.success) {
                console.log(response.data)
                setRowData(response.data.data.accounts)
                setPagination(prev => ({
                    ...prev,
                    current_page: response.data.data.pagination.current_page,
                    per_page: response.data.data.pagination.per_page,
                    total: response.data.data.pagination.total,
                    last_page: response.data.data.pagination.last_page,
                }))
            }
        }
        catch (err) {
            setFetchError(handleAxiosError(err))
        }
        finally {
            setFetchLoading(false);
        }
    }

    // Create Account
    const createAccountFun = async (e) => {
        e.preventDefault()
        setError("")
        setLoading(true)
        const accountData = {
            ...newAccount,
            account_pin: pin
        };
        try {
            const response = await createAccount(accountData)
            console.log(response.data)
            if (response.data.success) {
                setOpen(false)
                onCloseFun()
                fetchAccounts(pagination.current_page);
            }
        }
        catch (err) {
            setError(handleAxiosError(err))
        }
        finally {
            setLoading(false);
        }
    }

    const onCloseFun = () => {
        setNewAccount({
            national_number: "",
            name: "",
            account_type: "",
        })
        setPin("")
    }

    return (
        < >
            <Toaster richColors position="top-right" />
            <div className="content flex flex-col gap-4">
                {/* Stats Cards */}
                <div className={`grid md:grid-cols-[1fr_1fr] xl:${isAdmin ? 'grid-cols-[1fr_1fr_1fr_1fr_70px]' : 'grid-cols-4'} items-start gap-3 xl:gap-5!`}>
                    {dashboardCards.map((card, index) => (
                        <DashReportCard
                            key={index}
                            title={card.title}
                            value={card.value}
                            description={card.description}
                            color={card.color}
                            icon={card.icon}
                            change={card.change || null}
                            className="flex"
                        />
                    ))}
                    {isAdmin && (
                        <>
                            <div className='flex items-center p-4 gap-4 xl:hidden'>
                                <MainBtn details={{ icon: <FaPlus />, classes: "main-btn self-center justify-self-center rounded-[50%]! py-6!", onclick: () => setOpen(true) }} />
                                <h4 className='text-text-primary! text-normal! mb-0'>Create Account</h4>
                            </div>
                            <MainBtn details={{ btnTitle: "Create Account", icon: <FaPlus />, classes: "hidden! xl:block! main-btn self-center justify-self-center rounded-[50%]! py-6!", onclick: () => setOpen(true) }} />
                        </>
                    )}
                </div>

                {/* All accounts table */}
                <DataTable
                    fetchData={fetchAccounts}
                    fetchLoading={fetchLoading}
                    fetchError={fetchError}
                    rowData={rowData}

                    columns={colDefs}
                    allColumns={allColumns}
                    visibleColumnsDefault={visibleColumns}
                    hiddenColumnsDefault={hiddenColumns}

                    pagination={pagination}
                    setPagination={setPagination}
                    onFilterChange={handleFilterChange}
                />

                {/* create account form */}
                {open && (
                    <FormDialog
                        open={open}
                        onClose={() => {
                            setOpen(false)
                            onCloseFun()
                        }}
                        title="Create Account"
                    >
                        <form
                            onSubmit={createAccountFun}
                            className="flex flex-col gap-4 p-2 modal-form"
                        >
                            {error && <Alert className='mb-10! text-small' key="danger" variant="danger">
                                {error}
                            </Alert>
                            }

                            <div className="flex items-center gap-3">
                                <label className="block mb-1">National Num</label>
                                <input
                                    type="text"
                                    name="national_number"
                                    value={newAccount.national_number}
                                    onChange={(e) => handleChange(e, "national_number", newAccount, setNewAccount)}
                                    required
                                    className="w-full border rounded p-2"
                                />
                            </div>

                            <div className="flex items-center gap-3">
                                <label className="block mb-1">Account name</label>
                                <input
                                    type="text"
                                    name="name"
                                    value={newAccount.name}
                                    onChange={(e) => handleChange(e, "name", newAccount, setNewAccount)}
                                    required
                                    className="w-full border rounded p-2"
                                />
                            </div>

                            <Select
                                label="Account Type"
                                options={['savings', 'business', 'checking']}
                                name="account_type"
                                value={newAccount.account_type}
                                onChange={(val) => handleChange(val, "account_type", newAccount, setNewAccount)}
                                def="Select Account Type"
                            />

                            <div className="flex items-center gap-3">
                                <label className="block mb-1">Account PIN</label>
                                <OTPInput
                                    value={pin}
                                    name="account_pin"
                                    onChange={setPin}
                                    className="rounded-2xl otp"
                                    inputStyle="w-22! h-14! text-text-primary! text-center text-normal! font-semibold rounded-2xl border-2  bg-bg-grey!
                                            focus:border-accent-primary 
                                            hover:border-accent-primary
                                            transition-all duration-200"
                                    numInputs={4}
                                    renderSeparator={<span className='m-2 text-normal text-accent-light'>-</span>}
                                    renderInput={(props) => <input {...props} />}
                                />
                            </div>

                            <div className="flex justify-between mt-4">
                                <button
                                    type="button"
                                    onClick={() => {
                                        setOpen(false)
                                        onCloseFun()
                                    }}
                                    className="cancel-btn"
                                >
                                    Cancel
                                </button>

                                <button type="submit" className="confirm-btn" disabled={loading}>
                                    {loading ? "Creating..." : "Create"}
                                </button>
                            </div>
                        </form>
                    </FormDialog>
                )}

                <AccountActionModal
                    ref={modalRef}
                    accountID={accountID}
                    onStatusChange={(accountId, status) => {
                        setRowData(prev =>
                            prev.map(item =>
                                item.id === accountId ? { ...item, status } : item
                            )
                        )
                    }}
                />
            </div>
        </ >
    )
}

export default AllAccounts