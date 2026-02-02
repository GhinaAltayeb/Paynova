import DataTable from "@/components/components/DataTable/DataTable";
import { getExchanges } from "@/lib/ExchangeManagement";
import { handleAxiosError } from "@/util/handleAxiosError";
import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Toaster } from "sonner";

function AllExchanges() {
    const [fetchLoading, setFetchLoading] = useState(false);
    const [fetchError, setFetchError] = useState("");

    const [pagination, setPagination] = useState({
        current_page: 1,
        per_page: 10,
        total: 0,
        last_page: 1,
    });
    const [rowData, setRowData] = useState([]);
    const [colDefs] = useState([
        { field: "id", headerName: "ID", minWidth: 50, hide: true, colId: "id" },
        { field: "user_id", headerName: "User Id", minWidth: 180, hide: true, colId: "user_id" },
        { field: "account_id", headerName: "Account Id", minWidth: 180, hide: true, colId: "account_id" },

        {
            field: "reference", headerName: "Reference", minWidth: 210,
            cellStyle: {
                color: 'var(--accent-primary)',
                fontWeight: "500"
            },
            colId: "reference"
        },

        { field: "from_currency", headerName: "From Currency", minWidth: 180, colId: "from_currency" },
        { field: "to_currency", headerName: "To Currency", minWidth: 180, colId: "to_currency" },
        { field: "amount_from", headerName: "Amount From", minWidth: 180, colId: "amount_from" },
        { field: "amount_to", headerName: "Amount to", minWidth: 180, colId: "amount_to" },
        { field: "rate_used", headerName: "Rate Used", minWidth: 180, colId: "rate_used" },
        {
            field: "status",
            minWidth: 180,
            cellRenderer: (params) => (
                <div>
                    <span
                        className={`py-1.5 px-4 rounded-full ${params.data.status === 'success' || params.data.status === 'completed' ?
                            'bg-[#B5F3C0] text-green' :
                            // params.data.status === 'failed' ?
                            //     'bg-yellow-100 text-yellow-600 text-danger' :
                            'bg-[#eebab3] text-danger'
                            }`}
                    >
                        {params.data.status === 'success' || params.data.status === 'completed' ? 'success' : params.data.status}
                    </span>
                </div>
            ),
        },
    ]);

    useEffect(() => {
        getAllExchangesFun(pagination.current_page)
    }, [])

    const getAllExchangesFun = async (page=1) => {
        setFetchLoading(true)
        setFetchError("")
        try {
            const response = await getExchanges(page, pagination.per_page)
            console.log(response.data)
            if (response.data.success) {
                setRowData(response.data.data)
                // setPagination(response.data.data.pagination)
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
        < >
            <Toaster richColors position="top-right" />
            <div className="content">
                {/* table */}
                <DataTable
                    fetchLoading={fetchLoading}
                    fetchError={fetchError}
                    rowData={rowData}

                    columns={colDefs}
                    allColumns={["reference", "from_currency", "to_currency", "amount_from", "amount_to", "rate_used", "status"]}
                    visibleColumnsDefault={["reference", "from_currency", "to_currency", "amount_from", "amount_to", "rate_used", "status"]}
                    hiddenColumnsDefault={[]}

                    pagination={pagination}
                    setPagination={setPagination}
                />
            </div>
        </ >
    )
}

export default AllExchanges