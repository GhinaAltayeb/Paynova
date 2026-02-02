import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router";
import debounce from "lodash/debounce";
import { Toaster } from "sonner";
import "sonner";

import { useUser } from "@/UseContext/User";
import { MainBtn } from "@/components/components/Buttons/ButtonComp";
import Modals from "@/components/Modals/Modals";
import { loanAllColumns, loanColumnDefs, loanHiddenColumns, loanVisibleColumns } from "@/components/components/Columns/loanColumns";
import DataTable from "@/components/components/DataTable/DataTable";
import DashReportCard from "@/components/components/Cards/DashReportCard";
import LoanRequestModal from "@/pages/Loans/LoanRequestModal";
import { useLoanTypes } from "@/UseContext/LoanTypesContext";
import { activateLoan, approveLoan, getAllLoans, rejectLoan } from "@/lib/LoansManagement";
import { handleAxiosError } from "@/util/handleAxiosError";
import { PERMISSIONS } from "@/util/permissions";
import { can } from "@/routes/ProtectedRoute";

import {
    MdCheckCircle,           // Approved Loans
    MdOutlineAttachMoney,    // Total Amount
    MdOutlineTrendingUp,     // Active Loans
    MdOutlinePendingActions  // Pending (Alternative)
} from 'react-icons/md';
import { IoWarningOutline } from "react-icons/io5";
import { FaPlus } from "react-icons/fa6";

function AllLoans() {
    const navigate = useNavigate();
    const { user } = useUser()
    const [loanID, setLoanID] = useState("")
    const [actionModal, setActionModal] = useState(null);
    const [showRequestModal, setShowRequestModal] = useState(false)
    const { loanTypes, fetchTypesError, fetchTypesLoading } = useLoanTypes();

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [fetchLoading, setFetchLoading] = useState(false);
    const [fetchError, setFetchError] = useState("");

    const [pagination, setPagination] = useState({
        current_page: 1,
        per_page: 10,
        total: 0,
        last_page: 1,
    });
    const [filters, setFilters] = useState({});

    const [rowData, setRowData] = useState([]);

    const pendingLoans = rowData.filter(loan => loan.status === 'pending').length;
    const approvedLoans = rowData.filter(loan => loan.status === 'approved').length;
    const activeLoans = rowData.filter(loan => loan.status === 'active').length;

    // stats cards
    const cards = [
        {
            title: "Total Loans",
            value: rowData.length,
            description: "All loan applications",
            color: "blue",
            icon: <MdOutlineAttachMoney size={24} />,
            change: "+8%",
        },
        {
            title: "Pending Review",
            value: pendingLoans,
            description: `${((pendingLoans / (rowData.length || 1)) * 100).toFixed(1)}% need action`,
            color: "yellow",
            icon: <MdOutlinePendingActions size={24} />,
        },
        {
            title: "Approved",
            value: approvedLoans,
            description: `${((approvedLoans / (rowData.length || 1)) * 100).toFixed(1)}% approval rate`,
            color: "purple",
            icon: <MdCheckCircle size={24} />,
        },
        {
            title: "Active",
            value: activeLoans,
            description: `${((activeLoans / (rowData.length || 1)) * 100).toFixed(1)}% activation rate`,
            color: "green",
            icon: <MdOutlineTrendingUp size={24} />,
        },
    ];

    useEffect(() => {
        fetchAllLoansFun(pagination.current_page);
    }, [pagination.current_page, pagination.per_page, filters]);


    const handleFilterChange = useCallback(
        debounce((model) => {
            setFilters(model);
        }, 2000),
        []
    );

    // Fetch loans
    const fetchAllLoansFun = async (page) => {
        setFetchLoading(true)
        setFetchError("")
        try {
            const res = await getAllLoans(page, pagination.per_page, { filters });
            if (res.data.success) {
                console.log(res.data)
                setRowData(res.data.data);
                setPagination(res.data.pagination);
            }
        } catch (err) {
            setFetchError(handleAxiosError(err))
        }
        finally {
            setFetchLoading(false)
        }
    };

    // Reject / Approve / Activate loan
    const handleLoanAction = async (action, loanID) => {
        setLoading(true);
        setError("");

        try {
            let response;

            if (action === "approve") {
                response = await approveLoan(loanID);
            }
            if (action === "reject") {
                response = await rejectLoan(loanID);
            }
            if (action === "activate") {
                response = await activateLoan(loanID);
            }
            console.log(response.data)
            if (response.data.success) {
                setRowData((prev) =>
                    prev.map((loan) =>
                        loan.id === response.data.data.id
                            ? { ...loan, status: response.data.data.status }
                            : loan
                    )
                );
                setActionModal(null);
            }
        } catch (err) {
            setError(handleAxiosError(err))
        } finally {
            setLoading(false);
        }
    }

    return (
        < >
            <Toaster richColors position="top-right" />
            <div className="content flex flex-col gap-4">

                <div className="grid md:grid-cols-[1fr_1fr] xl:grid-cols-[1fr_1fr_1fr_1fr_70px] items-start gap-3 xl:gap-5!">
                    {cards.map(card => (
                        <DashReportCard
                            key={card.title}
                            title={card.title}
                            value={card.value}
                            description={card.description}
                            color={card.color}
                            icon={card.icon}
                            change={card.change || null}
                            className="flex"
                        />
                    ))}
                    <div className='flex items-center p-4 gap-4 xl:hidden'>
                        <MainBtn details={{ icon: <FaPlus />, classes: "main-btn self-center justify-self-center rounded-[50%]! py-6!", onclick: () => setShowRequestModal(true) }} />
                        <h4 className='text-text-primary! text-normal! mb-0'>Apply Loan</h4>
                    </div>
                    <MainBtn details={{ btnTitle: "Create Account", icon: <FaPlus />, classes: "hidden! xl:block! main-btn self-center justify-self-center rounded-[50%]! py-6!", onclick: () => setShowRequestModal(true) }} />
                </div>

                <DataTable
                    fetchData={fetchAllLoansFun}
                    fetchLoading={fetchLoading}
                    fetchError={fetchError}
                    rowData={rowData}

                    columns={loanColumnDefs(navigate, setLoanID, setActionModal, user)}
                    allColumns={loanAllColumns}
                    visibleColumnsDefault={loanVisibleColumns}
                    hiddenColumnsDefault={loanHiddenColumns}

                    pagination={pagination}
                    setPagination={setPagination}
                    onFilterChange={handleFilterChange}
                />

                {/* create account form */}
                {showRequestModal && (
                    <LoanRequestModal
                        open={showRequestModal}
                        onClose={() => setShowRequestModal(false)}
                        loanTypes={loanTypes}
                    />
                )}

                {actionModal && (
                    <Modals
                        open={actionModal}
                        icon={<IoWarningOutline />}
                        title={`${actionModal.type} Loan`}
                        content={`Are you sure you want to ${actionModal.type} this loan?`}
                        onClose={() => {
                            setActionModal(null);
                            setError("");
                        }}
                        onConfirm={() => {
                            setLoanID(actionModal.loanId);
                            handleLoanAction(actionModal.type, actionModal.loanId);
                        }}
                        confirmText={
                            loading ? "Processing..." : actionModal.type
                        }
                        cancelText="Cancel"
                        loading={loading}
                        modalError={error}
                    />
                )}

                {can(user, PERMISSIONS.VIEW_APPROVED_REJECTED_LOANS) &&
                    <MainBtn
                        details={{ title: 'View Model\'s results', classes: "main-btn", onclick: () => navigate('/model-results') }}
                    />
                }
            </div>
        </ >
    )
}

export default AllLoans