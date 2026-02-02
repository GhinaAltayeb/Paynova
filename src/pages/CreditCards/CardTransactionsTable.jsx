import { AgGridReact } from "ag-grid-react";

export default function CardTransactionsTable({ transactions }) {
    const colDefs = [
        { field: "date", headerName: "Date" },
        { field: "type", headerName: "Type" },
        { field: "amount", headerName: "Amount" },
        { field: "currency", headerName: "Currency" },
        {
            field: "status",
            headerName: "Status",
            cellRenderer: (p) => (
                <span
                    className={`px-3 py-1 rounded-full text-xs ${p.value === "success"
                            ? "bg-green-200 text-green-800"
                            : "bg-red-200 text-red-800"
                        }`}
                >
                    {p.value}
                </span>
            ),
        },
    ];

    return (
        <div className="glass rounded-xl p-3">
            <AgGridReact
                rowData={transactions}
                columnDefs={colDefs}
                domLayout="autoHeight"
                pagination
            />
        </div>
    );
}
