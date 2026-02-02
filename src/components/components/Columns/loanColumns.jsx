import { formatSalary } from "../../../util/format";
import { MdOutlineSearch } from "react-icons/md";
import { FcCancel } from "react-icons/fc";
import { IoMdCheckmark } from "react-icons/io";
import { can } from "@/routes/ProtectedRoute";
import { useUser } from "@/UseContext/User";
import { PERMISSIONS } from "@/util/permissions";

export const loanColumnDefs = (
    navigate,
    setLoanID,
    setActionModal,
    user = null
) => [
        { field: "id", headerName: "ID", minWidth: 50, hide: true, colId: "id" },
        {
            field: "user_id",
            headerName: "User ID",
            minWidth: 50,
            hide: true,
            colId: "user_id",
        },
        {
            field: "account_id",
            headerName: "Account ID",
            minWidth: 50,
            hide: true,
            colId: "account_id",
        },

        {
            field: "loan_number",
            headerName: "Loan Number",
            minWidth: 180,
            colId: "loan_number",
            cellStyle: { color: "var(--accent-primary)", fontWeight: 500 },
        },

        {
            field: "amount", headerName: "Amount", minWidth: 180, colId: "amount", filter: "agNumberColumnFilter",
            valueFormatter: (params) => {
                if (!params.value) return '';
                return formatSalary(params.value)
            }
        },
        {
            field: "interest_rate",
            headerName: "Interest Rate",
            minWidth: 180,
            colId: "interest_rate",
            filter: "agNumberColumnFilter"
        },
        {
            field: "term_months",
            headerName: "Term Month",
            minWidth: 180,
            colId: "term_months",
            filter: "agNumberColumnFilter"
        },
        { field: "purpose", headerName: "Purpose", minWidth: 180, colId: "purpose" },
        {
            field: "monthly_payment",
            headerName: "Monthly Payment",
            minWidth: 180,
            colId: "monthly_payment",
        },
        {
            field: "total_payable",
            headerName: "Total Payable",
            minWidth: 180,
            colId: "total_payable",
            filter: "agNumberColumnFilter"
        },
        {
            field: "approved_at",
            headerName: "Approved At",
            minWidth: 180,
            colId: "approved_at",
        },
        {
            field: "completed_at",
            headerName: "Completed At",
            minWidth: 180,
            colId: "completed_at",
        },

        {
            field: "status", headerName: "Status", minWidth: 180, colId: "status",
            cellRenderer: (params) => (
                <div className="flex items-center justify-center w-full h-full" >
                    <span
                        className={`py-1.5 px-4 rounded-full ${(params.data.status === 'active' || params.data.status === 'completed') ?
                            'bg-[#B5F3C0] text-green' : params.data.status === 'approved' ?
                                'bg-yellow-100 text-yellow-600' :
                                'bg-[#eebab3] text-danger'
                            }`}
                        style={{ lineHeight: "normal" }} // prevents row height increase

                    >
                        {params.data.status}
                    </span>
                </div>
            ),
        },

        {
            headerName: "Actions",
            minWidth: 160,
            cellRenderer: (params) => {
                const status = params.data.status;

                return (
                    <div className="flex gap-2">
                        {status === "active" && (
                            <button
                                onClick={() =>
                                    navigate("/loan-details", {
                                        state: { loanID: params.data.id },
                                    })
                                }
                                className="font-semibold text-blue-600 hover:text-blue-800 px-3 py-1"
                                title="View Loan Details"
                            >
                                <MdOutlineSearch className="fill-accent-light! size-9" />
                            </button>
                        )}

                        {/* Pending → Approve / Reject */}
                        {status === "approved" && (
                            <>
                                {can(user, PERMISSIONS.ACTIVATE_LOAN) &&
                                    <button
                                        onClick={() =>
                                            setActionModal({ type: "activate", loanId: params.data.id })
                                        }
                                        className="text-emerald-600 hover:text-emerald-800 font-semibold px-3 py-1"
                                        title="Activate Loan"
                                    >
                                        <img src='/images/activate.png' className="size-7" alt="" />
                                    </button>
                                }

                                {can(user, PERMISSIONS.REJECT_LOAN) &&
                                    <button
                                        onClick={() =>
                                            setActionModal({ type: "reject", loanId: params.data.id })
                                        }
                                        className="text-red-600 hover:text-red-800 font-semibold px-3 py-1"
                                        title="Reject Loan"
                                    >
                                        <FcCancel className="size-9" />
                                    </button>
                                }
                            </>
                        )}

                        {/* Approved → Activate */}
                        {status === "rejected" && (
                            <>
                                {can(user, PERMISSIONS.APPROVE_LOAN) &&
                                    <button
                                        onClick={() =>
                                            setActionModal({ type: "approve", loanId: params.data.id })
                                        }
                                        className="text-green-600 hover:text-green-800 font-semibold px-3 py-1"
                                        title="Approve Loan"
                                    >
                                        <IoMdCheckmark className="size-9" />
                                    </button>
                                }
                            </>
                        )}
                    </div>
                );
            },
        },
    ];

export const loanVisibleColumns = [
    "loan_number",
    "interest_rate",
    "amount",
    "term_months",
    "status",
    "purpose",
];

export const loanHiddenColumns = [
    "monthly_payment",
    "total_payable",
    "approved_at",
    "completed_at",
];

export const loanAllColumns = [
    "loan_number",
    "interest_rate",
    "amount",
    "term_months",
    "purpose",
    "monthly_payment",
    "total_payable",
    "approved_at",
    "completed_at",
    "status",
];
