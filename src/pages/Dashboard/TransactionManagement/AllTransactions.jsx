"use client";
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router";

import { Toaster } from "sonner";
import "sonner";

import { MainBtn } from "@/components/components/Buttons/ButtonComp";
import DataTable from "@/components/components/DataTable/DataTable";
import DashReportCard from "@/components/components/Cards/DashReportCard";
import { cashTransactionsColumnDefs, transactionsColumnDefs } from "@/components/components/Columns/transactionColumns";
import TransferModal from "@/pages/Transactions/TransferModal";
import { getAllCashTransactions, getAllTransactions } from "@/lib/TransactionsManagement";
import { usePaginatedTable } from "@/hooks/usePaginatedTable";

import { FaPlus } from "react-icons/fa6";
import {
    FaCheckCircle,
    FaTimesCircle
} from "react-icons/fa";
import { GrTransaction } from "react-icons/gr";

function AllTransactions() {
    const navigate = useNavigate();
    const [showTransfer, setShowTransfer] = useState(false);
    const [formData, setFormData] = useState({
        from_account_number: "",
        to_account_number: "",
        currency: "",
        amount: "",
        note: "",
        category: ""
    });

    const cash = usePaginatedTable(getAllCashTransactions, { pageSize: 10 });
    const transaction = usePaginatedTable(getAllTransactions, { pageSize: 10 });
    
    const stats = useMemo(() => {
        const total = transaction.rowData.length;
        const success = transaction.rowData.filter(t => t.status === "success").length;
        const failed = transaction.rowData.filter(t => t.status === "failed").length;

        return {
            total,
            success,
            failed,
            successRate: total ? ((success / total) * 100).toFixed(1) : 0,
        };
    }, [transaction.rowData])

    const transactionsDashboardCards = [
        {
            title: "Total Transactions",
            value: stats.total,
            description: "All recorded transactions",
            color: "blue",
            icon: < GrTransaction size={22} />,
        },
        {
            title: "Successful",
            value: stats.success,
            description: `${stats.successRate}% success rate`,
            color: "green",
            icon: <FaCheckCircle size={22} />,
        },
        {
            title: "Failed",
            value: stats.failed,
            description: "Transactions that failed",
            color: "red",
            icon: <FaTimesCircle size={22} />,
        },

        {
            title: "New This Month",
            value: 3,
            description: "Made this month",
            color: "purple",
            icon: <FaPlus size={22} />,
        }
    ]
    return (
        < >
            <Toaster richColors position="top-right"  />
            <div className="content flex flex-col gap-4">
                <div className="grid md:grid-cols-[1fr_1fr] xl:grid-cols-[1fr_1fr_1fr_1fr_70px] items-start gap-3 xl:gap-5!">
                    {transactionsDashboardCards.map((card, index) => (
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

                    {/* Mobile action */}
                    <div className="flex items-center p-4 gap-4 xl:hidden">
                        <MainBtn
                            details={{
                                icon: <FaPlus />,
                                classes:
                                    "main-btn self-center justify-self-center rounded-[50%]! py-6!",
                                onclick: () => setShowTransfer(true)
                            }}
                        />
                        <h4 className="text-text-primary! text-normal! mb-0">
                            New Transaction
                        </h4>
                    </div>

                    {/* Desktop action */}
                    <MainBtn
                        details={{
                            btnTitle: "New Transaction",
                            icon: <FaPlus />,
                            classes:
                                "hidden! xl:block! main-btn self-center justify-self-center rounded-[50%]! py-6!",
                            onclick: () => setShowTransfer(true)
                        }}
                    />
                </div>

                {/* internal / external transactions table */}
                <DataTable
                    title="Internal / External Transaction"
                    fetchLoading={transaction.loading}
                    fetchError={transaction.error}
                    rowData={transaction.rowData}

                    columns={transactionsColumnDefs()}
                    allColumns={["reference", "type", "amount", "currency", "date", "from_account_number", "to_account_number", "status"]}
                    visibleColumnsDefault={["reference", "type", "amount", "currency", "date", "from_account_number", "to_account_number", "status"]}
                    hiddenColumnsDefault={[]}

                    pagination={transaction.pagination}
                    setPagination={transaction.setPagination}
                    onFilterChange={transaction.handleFilterChange}
                />

                <MainBtn
                    details={{ title: 'View Model\'s results', classes: "main-btn mb-5! self-center!", onclick: () => navigate('/transactions-model-results') }}
                />

                {/* cash transaction table */}
                <DataTable
                    title="Cash Transaction"
                    fetchLoading={cash.loading}
                    fetchError={cash.error}
                    rowData={cash.rowData}

                    columns={cashTransactionsColumnDefs()}
                    allColumns={["type", "amount", "currency", "date", "status"]}
                    visibleColumnsDefault={["type", "amount", "currency", "date", "status"]}
                    hiddenColumnsDefault={[]}

                    pagination={cash.pagination}
                    setPagination={cash.setPagination}
                    onFilterChange={transaction.handleFilterChange}
                    placement="top"
                />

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
                            category: ""
                        })
                    }}
                    formData={formData}
                    setFormData={setFormData}
                    onSuccess={() => {
                        transaction.refresh()
                    }}
                    accountNumInput={true}
                    employee={true}
                />
            </div>
        </ >
    )
}

export default AllTransactions