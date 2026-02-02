// src/hooks/usePaginatedTable.js
import { useCallback, useEffect, useState } from "react";
import { handleAxiosError } from "@/util/handleAxiosError";
import debounce from "lodash/debounce";

const defaultPagination = {
    current_page: 1,
    per_page: 10,
    total: 0,
    last_page: 1,
};

export function usePaginatedTable(
    fetcher,
    { pageSize = 10, auto = true } = {},
    accountID = null
) {
    const [rowData, setRowData] = useState([]);
    const [pagination, setPagination] = useState({
        ...defaultPagination,
        per_page: pageSize,
    });
    const [filters, setFilters] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const fetch = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const res = await fetcher({
                account_id:accountID ? accountID : "",
                page:pagination.current_page,
                per_page:pagination.per_page,
                filters :filters 
            });
            console.log(res.data);
            if (res?.data?.success) {
                const payload = res.data.data;
                setRowData(
                    payload.loans ??
                    payload.transactions ??
                    payload.cash_transactions ??
                    []
                );
                setPagination((prev) => ({ ...prev, ...(payload.pagination ?? {}) }));
            }
        } catch (err) {
            setError(handleAxiosError(err));
        } finally {
            setLoading(false);
        }
    }, [fetcher, pagination.current_page, pagination.per_page, filters]);

    useEffect(() => {
        if (auto) fetch();
    }, [auto, fetch]);

    const handleFilterChange = useCallback(
        debounce((model) => {
            console.log(model)
            setFilters(model);
        }, 2000),
        []
    );

    const setPageSize = useCallback((per_page) => {
        setPagination((p) => ({ ...p, per_page, current_page: 1 }));
    }, []);

    return {
        rowData,
        setRowData,
        pagination,
        setPagination,
        loading,
        error,
        fetch,
        setPageSize,
        handleFilterChange,
        refresh: fetch,
    };
}
