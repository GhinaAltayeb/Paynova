import React, { useEffect, useState } from "react";
import { useLocation } from "react-router";

import DataTable from "@/components/components/DataTable/DataTable";
import DashReportCard from "@/components/components/Cards/DashReportCard";
import LoanRepayModal from "@/pages/Loans/LoanRepayModal";
import { getRepaymentsLoan } from "@/lib/LoansManagement";
import { formatSalary } from "@/util/format";
import { handleAxiosError } from "@/util/handleAxiosError";

import {
    FaMoneyBillWave,        // Total
    FaCheckCircle,       // Paid
    FaBalanceScale,      // Remaining
    FaPercentage,        // Interest
    FaHandHoldingUsd
} from 'react-icons/fa';

function LoanDetails() {
    const { state } = useLocation();
    const loanID = state?.loanID;

    const [loan, setLoan] = useState({
        id: 1,
        loan_number: "LN-2025-0001",
        account_id: 2,
        amount: "30000000.00",
        interest_rate: "5.5",
        term_months: 24,
        status: "active",
        created_at: "2025-12-16T18:44:56.000000Z",
    });
    const [repayments, setRepayments] = useState([{
        id: 1,
        loan_id: 1,
        account_id: 2,
        amount: "1250000.00",
        paid_amount: "1250000.00",
        late_fee: "0.00",
        payment_reference: "TXN-001",
        due_date: "2025-11-16T00:00:00.000000Z",
        status: "paid",
        paid_at: "2025-11-15T12:00:00.000000Z",
    },
    {
        id: 2,
        loan_id: 1,
        account_id: 2,
        amount: "1250000.00",
        paid_amount: null,
        late_fee: "25000.00",
        payment_reference: null,
        due_date: "2025-12-16T00:00:00.000000Z",
        status: "pending", // frontend will detect as late
        paid_at: null,
    },
    {
        id: 3,
        loan_id: 1,
        account_id: 2,
        amount: "1250000.00",
        paid_amount: null,
        late_fee: "0.00",
        payment_reference: null,
        due_date: "2026-01-16T00:00:00.000000Z",
        status: "late",
        paid_at: null,
    },
    {
        id: 4,
        loan_id: 1,
        account_id: 2,
        amount: "1250000.00",
        paid_amount: null,
        late_fee: "0.00",
        payment_reference: null,
        due_date: "2026-02-16T00:00:00.000000Z",
        status: "pending",
        paid_at: null,
    },]);
    const [fetchLoading, setFetchLoading] = useState(false);
    const [fetchError, setFetchError] = useState("");
    const [pagination, setPagination] = useState({
        current_page: 1,
        per_page: 10,
        total: 0,
        last_page: 1,
    });

    const [payRow, setPayRow] = useState(null);
    const [showRepayModal, setShowRepayModal] = useState(false);

    useEffect(() => {
        getRepaymentsFun(pagination.current_page);
    }, [pagination.current_page, pagination.per_page]);

    const getRepaymentsFun = async (page = 1) => {
        setFetchLoading(true);
        try {
            const res = await getRepaymentsLoan({
                loan_id: loanID,
                page: page,
                per_page: pagination.per_page
            })
            if (res.data.success) {
                console.log(res.data)
                if (pagination.current_page === 1) {
                    const dataWithPayFlag = markFirstUnpaid(res.data.data.loan_repayments);
                    setRepayments(dataWithPayFlag);
                }
                else {
                    setRepayments(res.data.data.loan_repayments)
                }
                setLoan(res.data.data.laon)
                setPagination(res.data.data.pagination)
            }

        }
        catch (err) {
            setFetchError(handleAxiosError(err))
        }

        finally {
            setFetchLoading(false);
        }
    };


    const markFirstUnpaid = (rows, firstPage = true) => {
        let found = false;

        return rows.map(row => {
            if (!found && row.status !== "success") {
                found = true;
                return { ...row, can_pay: true };
            }
            return { ...row, can_pay: false };
        });
    };



    /* ---------------- SUMMARY ---------------- */
    const total = repayments.reduce((s, r) => s + Number(r.amount), 0);
    const paid = repayments.reduce((s, r) => s + Number(r.paid_amount ?? 0), 0);
    const remaining = total - paid;

    const columns = [
        { field: "id", headerName: "ID", minWidth: 50, hide: true, colId: "id" },
        { field: "loan_id", headerName: "Loan Id", minWidth: 50, hide: true, colId: "loan_id" },
        { field: "account_id", headerName: "Account Id", minWidth: 50, hide: true, colId: "account_id" },

        {
            field: "payment_reference",
            headerName: "Payment Reference",
            minWidth: 210,
            cellStyle: {
                color: 'var(--accent-primary)',
                fontWeight: "500"
            }
        },

        {
            field: "due_date",
            headerName: "Due Date",
            valueGetter: (p) => new Date(p.data.due_date).toLocaleDateString(),
            colId: "due_date"
        },

        {
            field: "amount",
            headerName: "Amount",
            valueGetter: (p) => formatSalary(p.data.amount),
            colId: "amount"
        },

        {
            field: "paid_amount",
            headerName: "Paid Amount",
            valueGetter: (p) => formatSalary(p.data.paid_amount),
            colId: "paid_amount"
        },

        {
            field: "late_fee",
            headerName: "Late Fee",
            valueGetter: (p) => formatSalary(p.data.late_fee),
            colId: "late_fee"
        },

        {
            field: "status",
            headerName: "Status",
            cellRenderer: (p) => {
                // const status = getInstallmentStatus(p.data);
                const colors = {
                    success: "bg-[#B5F3C0] text-[#17851F]!",
                    pending: "bg-[#FBE6A1] text-[#FF4242]!",
                    failed: "bg-[#eebab3] text-danger",
                };

                return (
                    <div className="flex items-center justify-center w-full h-full" >
                        <span className={`py-1.5 px-4 rounded-full ${p.data.status === 'success' ?
                            'bg-[#B5F3C0] text-green' : p.data.status === 'pending' ?
                                'bg-yellow-100 text-yellow-600' :
                                'bg-[#eebab3] text-danger!'
                            }}`}
                            style={{ lineHeight: "normal" }}
                        >
                            {p.data.status}
                        </span>
                    </div>
                )
            },
            colId: "status"
        },
        {
            field: "paid_at",
            headerName: "Paid At",
            valueGetter: (p) => new Date(p.data.paid_at).toLocaleDateString(),
            colId: "paid_at"
        },
        {
            headerName: "Action",
            maxWidth: 100,
            cellRenderer: (p) =>
                p.data.can_pay ? (
                    <button
                        onClick={() => {
                            setShowRepayModal(true);
                            setPayRow(p.data);
                        }}
                        className="text-blue-600 font-semibold hover:text-blue-800 w-full h-full flex justify-center items-center"
                        title="Pay"
                    >
                        <FaHandHoldingUsd size={20} />
                    </button>
                ) : null,
        },
    ];

    return (
        < >
            <div className="content">

                {fetchLoading && <div className='flex justify-center size-full'><span className="loader">Load&nbsp;ng</span></div>}

                {(fetchError && fetchError !== "" && !fetchLoading) && (
                    <div className="text-red-500 text-large text-center py-4">{fetchError}</div>
                )}

                {(!fetchLoading && fetchError === "") &&
                    <>
                        {/* -------- HEADER -------- */}
                        <div className="flex justify-between items-center mb-6">
                            <div>
                                <h1 className="text-xl text-text-dark! font-semibold">
                                    Loan #{loan.loan_number}
                                </h1>
                            </div>

                            <span className="px-4 py-1 text-medium rounded-full bg-blue-100 text-blue-700">
                                {loan.status}
                            </span>
                        </div>

                        {/* -------- SUMMARY -------- */}
                        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-9 mb-8">
                            <DashReportCard color="blue" title="Total Amount" value={formatSalary(total)} icon={<FaMoneyBillWave className="w-7 h-7" />} />
                            <DashReportCard color="green" title="Paid" value={formatSalary(paid)} icon={<FaCheckCircle className="w-7 h-7" />} />
                            <DashReportCard color="red" title="Remaining" value={formatSalary(remaining)} icon={<FaBalanceScale className="w-7 h-7" />} />
                            <DashReportCard color="yellow" title="Interest" value={`${loan.interest_rate}%`} icon={<FaPercentage className="w-7 h-7" />} />
                        </div>

                        {/* -------- REPAYMENT TABLE -------- */}

                        <DataTable
                            title="Repayment Schedule"
                            fetchData={getRepaymentsFun}
                            fetchLoading={fetchLoading}
                            fetchError={fetchError}
                            rowData={repayments}
                            columns={columns}

                            pagination={pagination}
                            setPagination={setPagination}

                        />

                        {/* -------- PAY MODAL -------- */}
                        {payRow && (
                            <LoanRepayModal
                                open={showRepayModal}
                                loan={loan}
                                onClose={() => setShowRepayModal(false)}
                                remaining={payRow.amount - payRow.paid_amount}
                                setRowData={setRepayments}
                                onSuccess={getRepaymentsFun}
                            />
                        )}
                    </>
                }
            </div>
        </ >
    );
}

export default LoanDetails;
