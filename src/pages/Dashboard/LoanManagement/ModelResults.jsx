import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router";

import { Toaster } from "sonner";

import { useUser } from "@/UseContext/User";
import DataTable from "@/components/components/DataTable/DataTable";
import Modals from "@/components/Modals/Modals";
import { loanAllColumns, loanColumnDefs, loanHiddenColumns, loanVisibleColumns } from "@/components/components/Columns/loanColumns";
import {
    getApprovedLoans,
    getRejectedLoans,
    approveLoan,
    rejectLoan,
    activateLoan,
} from "@/lib/LoansManagement";

import { handleAxiosError } from "@/util/handleAxiosError";
import { usePaginatedTable } from "@/hooks/usePaginatedTable";

import { IoWarningOutline } from "react-icons/io5";
function ModelResults() {
    const navigate = useNavigate();
    const {user} = useUser()
    const [actionModal, setActionModal] = useState(null);
    const [actionStatus, setActionStatus] = useState({ loading: false, error: null });

    const approved = usePaginatedTable(getApprovedLoans, { pageSize: 10 });
    const rejected = usePaginatedTable(getRejectedLoans, { pageSize: 10 });

    const columns = useMemo(
        () => loanColumnDefs(navigate, () => { }, setActionModal , user),
        [navigate]
    );

    const loanActionMap = {
        approve: approveLoan,
        reject: rejectLoan,
        activate: activateLoan,
    };

    const handleLoanAction = async (type, loanId) => {
        setActionStatus({ loading: true, error: null });
        try {
            const apiCall = loanActionMap[type];
            const res = await apiCall(loanId);

            if (res.data.success) {
                setActionModal(null);

                approved.fetch();
                rejected.fetch();
            }
        } catch (err) {
            setActionStatus({ loading: false, error: handleAxiosError(err) })
        } finally {
            setActionStatus(prev => ({ ...prev, loading: false }));
        }
    };

    return (
        < >
            <Toaster richColors position="top-right" />

            <div className="flex flex-col gap-5">
                <DataTable
                    title="Approved Loans"
                    columns={columns}
                    rowData={approved.rowData}
                    fetchLoading={approved.loading}
                    fetchError={approved.error}
                    allColumns={loanAllColumns}
                    visibleColumnsDefault={loanVisibleColumns}
                    hiddenColumnsDefault={loanHiddenColumns}
                    pagination={approved.pagination}
                    setPagination={approved.setPagination}
                    fetchData={approved.fetch} 
                />

                <DataTable
                    title="Rejected Loans"
                    columns={columns}
                    rowData={rejected.rowData}
                    fetchLoading={rejected.loading}
                    fetchError={rejected.error}
                    allColumns={loanAllColumns}
                    visibleColumnsDefault={loanVisibleColumns}
                    hiddenColumnsDefault={loanHiddenColumns}
                    pagination={rejected.pagination}
                    setPagination={rejected.setPagination}
                    fetchData={rejected.fetch}
                    placement="top"
                />
            </div>

            {actionModal && (
                <Modals
                    open
                    icon={<IoWarningOutline />}
                    title={`${actionModal.type} Loan`}
                    content={`Are you sure you want to ${actionModal.type} this loan?`}
                    onClose={() => setActionModal(null)}
                    onConfirm={() => handleLoanAction(actionModal.type, actionModal.loanId)}
                    confirmText={actionStatus.loading ? "Processing..." : actionModal.type}
                    cancelText="Cancel"
                    loading={actionStatus.loading}
                    modalError={actionStatus.error}
                />
            )}
        </ >
    );
}

export default ModelResults;
