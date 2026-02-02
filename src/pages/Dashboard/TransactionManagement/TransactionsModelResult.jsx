import React, { useCallback, useEffect, useState } from 'react'
import DataTable from '@/components/components/DataTable/DataTable';
import { editDecision, getTransactionsModelDecision } from '@/lib/TransactionsManagement';
import { handleAxiosError } from '@/util/handleAxiosError';
import { Toaster } from "sonner";
import { toast } from "sonner";
import debounce from "lodash/debounce";
import Modals from '@/components/Modals/Modals';
import { IoIosInformationCircleOutline } from "react-icons/io";
import { IoWarningOutline } from 'react-icons/io5';

function TransactionsModelResult() {
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);
    const [fetchLoading, setFetchLoading] = useState(false);
    const [fetchError, setFetchError] = useState("");

    const [featuresModalOpen, setFeaturesModalOpen] = useState(false);
    const [selectedFeatures, setSelectedFeatures] = useState(null);
    const [confirmModalOpen, setConfirmModalOpen] = useState(false);
    const [decisionAction, setDecisionAction] = useState(null);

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
        { field: "account_number", headerName: "Account Number", minWidth: 180, colId: "account_number" },
        { field: "first_name", headerName: "First Name", minWidth: 180, colId: "first_name" },
        { field: "last_name", headerName: "Last Name", minWidth: 180, colId: "last_name" },
        { field: "rule_decision", headerName: "Rule Decision", minWidth: 180, colId: "rule_decision" },
        { field: "ml_decision", headerName: "Ml Decision", minWidth: 180, colId: "ml_decision" },
        { field: "final_decision", headerName: "Final Decision", minWidth: 180, colId: "final_decision" },
        {
            field: "triggered_rules", headerName: "Triggered Rules", minWidth: 180, colId: "triggered_rules",
            valueFormatter: (params) =>
                Array.isArray(params.value) && params.value.length
                    ? params.value.join(", ")
                    : "—",
        },
        {
            field: "date", headerName: "Date", minWidth: 180, colId: "date",
            valueGetter: (params) => {
                return params.data.date ? new Date(params.data.date) : null;
            },
            valueFormatter: (params) => {
                if (!params.value) return '';
                return params.value.toLocaleDateString();
            }
        },

        {
            headerName: "Actions",
            minWidth: 180,
            cellRenderer: (params) => {
                const current = params.data.final_decision;
                const nextDecision =
                    current === "reviewed" ? "rejected" :
                        current === "rejected" ? "reviewed" :
                            null;

                return (
                    <div className="flex gap-2 items-center ">
                        <button
                            onClick={() => {
                                setSelectedFeatures(params.data.features);
                                setFeaturesModalOpen(true);
                            }}
                            className="flex justify-center items-center px-2 bg-blue-100 text-blue-600 rounded text-xs hover:bg-blue-200"
                        >
                            View Features
                        </button>

                        {nextDecision && (
                            <button
                                onClick={() => {
                                    setDecisionAction({
                                        id: params.data.id,
                                        nextDecision,
                                    });
                                    setConfirmModalOpen(true);
                                }}
                                className={`px-2 py-0.5 rounded text-xs ${nextDecision === "rejected"
                                    ? "bg-red-100 text-red-600 hover:bg-red-200"
                                    : "bg-yellow-100 text-yellow-700 hover:bg-yellow-200"
                                    }`}
                            >
                                {nextDecision === "rejected" ? "Reject" : "Review"}
                            </button>
                        )}
                    </div>
                );
            },
        }
    ])

    useEffect(() => {
        fetchTransactionsModalResults(pagination.current_page)
    }, [pagination.current_page, pagination.per_page, filters])

    const handleFilterChange = useCallback(
        debounce((model) => {
            setFilters(model);
        }, 2000),
        []
    );

    const fetchTransactionsModalResults = async (page) => {
        setFetchLoading(true)
        setFetchError("")
        try {
            const response = await getTransactionsModelDecision({
                page: page,
                per_page: pagination.per_page,
                filters: filters
            })
            console.log(response.data)
            if (response.data.success) {
                setRowData(response.data.data.decisions)
                setPagination(response.data.data.pagination)
            }
        }
        catch (err) {
            setFetchError(handleAxiosError(err))
        }
        finally {
            setFetchLoading(false);
        }
    }


    const editDecisionFun = async () => {
        if (!decisionAction) return;
        console.log(decisionAction)
        setLoading(true);
        try {
            const res = await editDecision(decisionAction.id, decisionAction.nextDecision)
            console.log(res.data)
            if (res.data.success) {
                toast.success("Decision updated successfully");
                setConfirmModalOpen(false);
                setDecisionAction(null);
            }

            fetchTransactionsModalResults(pagination.current_page);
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
                <DataTable
                    fetchData={fetchTransactionsModalResults}
                    fetchLoading={fetchLoading}
                    fetchError={fetchError}
                    rowData={rowData}

                    columns={colDefs}
                    allColumns={["account_number", "first_name", "last_name", "rule_decision",
                        "ml_decision", "final_decision", "triggered_rules", "date"]}
                    visibleColumnsDefault={["account_number", "first_name", "last_name", "rule_decision",
                        "ml_decision", "final_decision", "triggered_rules", "date"]}
                    hiddenColumnsDefault={[]}

                    pagination={pagination}
                    setPagination={setPagination}
                    onFilterChange={handleFilterChange}
                />

                {featuresModalOpen && selectedFeatures && (
                    <Modals
                        open={featuresModalOpen}
                        icon={< IoIosInformationCircleOutline size={25} className='stroke-(--accent-secondary) fill-(--accent-primary)' />}
                        title={"Transaction Features"}
                        content={
                            <div className="grid grid-cols-1 gap-3 text-medium">
                                {Object.entries(selectedFeatures).map(([key, value]) => (
                                    <div
                                        key={key}
                                        className="flex justify-between gap-2 bg-bg-secondary dark:bg-text-secondary p-2 rounded"
                                    >
                                        <span className="font-medium text-gray-600 dark:text-bg-dark-blue">
                                            {key.replace(/_/g, " ")}
                                        </span>
                                        <span className="text-text-dark-blue">
                                            {typeof value === "boolean" ? (value ? "Yes" : "No") : value}
                                        </span>
                                    </div>
                                ))}
                            </div>
                        }
                        onClose={() => {
                            setFeaturesModalOpen(false);
                            setSelectedFeatures(null);
                        }}
                    // cancelText="Cancel"
                    />
                )}

                {confirmModalOpen && decisionAction && (
                    <Modals
                        open={confirmModalOpen}
                        icon={<IoWarningOutline className='stroke-(--bg-danger) fill-(--bg-danger)' />}
                        title="Confirm Decision"
                        content={
                            <p className="text-medium text-text-dark">
                                Are you sure you want to{" "}
                                <strong className="capitalize text-accent-primary">
                                    {decisionAction.nextDecision === "rejected" ? "Reject" : 'Review'}
                                </strong>{" "}
                                this transaction?
                            </p>
                        }
                        onClose={() => {
                            setConfirmModalOpen(false);
                            setDecisionAction(null);
                        }}
                        onConfirm={editDecisionFun}
                        confirmText={loading ? "Processing..." : "Confirm"}
                        cancelText="Cancel"
                        loading={loading}
                        modalError={error}
                    />
                )}
            </div>
        </ >
    )
}

export default TransactionsModelResult