"use client";
import { useLocation } from "react-router";

import { Toaster } from "sonner";
import "sonner";

import { useUser } from "@/UseContext/User";
import { MainBtn } from "@/components/components/Buttons/ButtonComp";
import { cashTransactionsColumnDefs, transactionsColumnDefs } from "@/components/components/Columns/transactionColumns";
import { usePaginatedTable } from "@/hooks/usePaginatedTable";
import DataTable from "@/components/components/DataTable/DataTable";
import Select from "@/components/components/Select/Select";
import { getCashTransactions, getTransactions } from "@/lib/Transactions";

import { FaRegFilePdf } from "react-icons/fa6";
import { RiFileExcel2Line } from "react-icons/ri";

function Transactions() {
  const location = useLocation()
  const { accountID: accountid } = useUser()
  const accountID =
    location.state?.accountID ||
    accountid ||
    null;

  const transaction = usePaginatedTable(getTransactions, { pageSize: 10 }, accountID);
  const cash = usePaginatedTable(getCashTransactions, { pageSize: 10 }, accountID);

  return (
    <>
      <Toaster richColors position="top-right" />
      <div className="flex flex-col gap-5">
        {/* Internal / External transactions table */}
        <DataTable
          title="Internal / External Transaction"
          fetchLoading={transaction.loading}
          fetchError = {transaction.error}
          rowData={transaction.rowData}

          columns={transactionsColumnDefs()}
          allColumns={["reference", "type", "amount", "currency", "date", "category", "from_account_number", "to_account_number", "status"]}
          visibleColumnsDefault={["reference", "type", "amount", "currency", "date", "category", "from_account_number", "to_account_number", "status"]}
          hiddenColumnsDefault={[]}

          pagination={transaction.pagination}
          setPagination={transaction.setPagination}
          onFilterChange={transaction.handleFilterChange}
        />

        {/* Cash transactions table */}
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
          onFilterChange={cash.handleFilterChange}
          placement="top"
        />

      </div>
    </ >
  )
}

export default Transactions

// Pagination 
export function PaginationControls({ pagination, fetch, setPagination, exportPDF, exportCSV, placement ="bottom"}) {
  const { current_page, last_page } = pagination;
  const start = (pagination.current_page - 1) * pagination.per_page + 1;
  const end = Math.min(pagination.current_page * pagination.per_page, pagination.total);
  return (
    <div className="pagination grid grid-cols-3 flex-col row-gap-3 sm:flex-row flex-wrap justify-between items-center mt-3 text-medium! text-gray-600 dark:text-gray-200">

      {/* Export buttons */}
      {exportCSV && exportPDF && (
        <div className={`flex justify-end items-center gap-3 flex-row order-3 sm:order-1! `}>
          Export :
          <MainBtn details={{
            title: "CSV", classes: "main-btn bg-purple! text-white text-medium!", icon: <RiFileExcel2Line />, onclick: exportCSV
          }} />
          <MainBtn details={{ title: "PDF", classes: "main-btn main-btn bg-amber-100! text-amber-700! hover:bg-amber-200 text-medium!", icon: <FaRegFilePdf />, onclick: exportPDF }} />
        </div>
      )}

      <div className="flex order-1 sm:order-2! gap-2 items-center">
        <button
          disabled={pagination.current_page === 1}
          onClick={() => setPagination({
            ...pagination,
            current_page: pagination.current_page - 1,
          })}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Previous
        </button>

        <span>
          Page {current_page} of {last_page}
        </span>

        <button
          disabled={pagination.current_page === pagination.last_page}
          onClick={() => setPagination({
            ...pagination,
            current_page: pagination.current_page + 1,
          })}
          className="px-3 py-1 border rounded disabled:opacity-50"
        >
          Next
        </button>
      </div>

      <span className="flex items-center gap-3 order-2 sm:order-3! ">
        Showing {start}-{end} of {pagination.total} items
        <Select
          options={[5, 10, 20, 50]}
          value={pagination.per_page}
          def="Select num of items"
          onChange={(value) => setPagination({ ...pagination, per_page: Number(value) })}
          customeCss="order-2 sm:order-1"
          position='absolute! z-[10000] mt-1 '
          placement={placement}
        />
      </span>
    </div>
  )
}
