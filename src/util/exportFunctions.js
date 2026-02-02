
import jsPDF from "jspdf";
import { autoTable } from "jspdf-autotable";
// export table as CSV 
export const handleExportCSV = (gridApi, fileName = "export.csv") => {
    if (!gridApi) return console.error("Grid API not found for CSV export.");

    gridApi.exportDataAsCsv({
        fileName,
    });
};

// export table as PDF 
export const handleExportPDF = (rowData) => {
    const doc = new jsPDF();
    doc.text("Transaction Report", 14, 15);
    const data = rowData.map((r) => [r.id, r.type, r.amount, r.currency, r.status, r.date, r.from_account_number, r.to_account_number]);
    autoTable(doc, {
        head: [["ID", "Type", "Amount", "Currency", "Status", "Date", "From Account", "To Account"]],
        body: data,
        startY: 20,
    });
    doc.save("transactions.pdf");
};