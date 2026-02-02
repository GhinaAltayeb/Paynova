import React, { useState, useEffect, useRef } from 'react';
import {
    BarChart, Bar, PieChart, Pie, Cell, LineChart, Line,
    XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer,
    AreaChart, Area
} from 'recharts';
import { format, subMonths } from 'date-fns';
import { jsPDF } from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import Checkbox from '@mui/material/Checkbox';

import { useUser } from '@/UseContext/User';
import ReportsCard from '@/components/components/Cards/ReportsCard';
import { categoryConfig } from '@/components/components/Columns/transactionColumns';
import { getPaymentsReport } from '@/lib/Transactions';
import { handleAxiosError } from '@/util/handleAxiosError';

const PaymentReportPage = () => {
    const { accountID } = useUser()
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [transactions, setTransactions] = useState([]);
    const [totalsByCurrency, setTotalsByCurrency] = useState({});
    const [highestByCurrency, setHighestByCurrency] = useState({});
    const [averageByCurrency, setAverageByCurrency] = useState({});
    const [percentagePerCategory, setPercentagePerCategory] = useState({});

    const [selectedCategories, setSelectedCategories] = useState(Object.keys(categoryConfig));
    const [dateRange, setDateRange] = useState([subMonths(new Date(), 1), new Date()]);
    const [searchTerm, setSearchTerm] = useState('');

    const [chartType, setChartType] = useState('bar');
    const [viewType, setViewType] = useState('chart');


    useEffect(() => {
        fetchData();
    }, [accountID, dateRange, selectedCategories, searchTerm]);

    // Fetch categorized data
    const fetchData = async () => {
        setLoading(true);
        try {
            const params = new URLSearchParams();

            params.append('account_id', accountID);
            params.append('start_date', format(dateRange[0], "yyyy-MM-dd"));
            params.append('end_date', format(dateRange[1], "yyyy-MM-dd"));
            searchTerm ? params.append('note', searchTerm) : ''

            if (selectedCategories.length > 0) {
                selectedCategories.forEach(cat => {
                    params.append('category[]', cat);
                });
            }

            const response = await getPaymentsReport(params.toString())
            console.log(response.data)
            if (response.data.success) {
                const payload = response.data.data;

                setPercentagePerCategory(payload.percentage_per_category)
                setTransactions(payload.transactions.map((t) => ({
                    ...t,
                    amount: Number(t.amount),
                })))
                setTotalsByCurrency(payload.totals_by_currency);
                setHighestByCurrency(payload.highest_by_currency);
                setAverageByCurrency(payload.average_by_currency);
                setLoading(false)

            }
        } catch (error) {
            setError(handleAxiosError(error))
        }
        finally {
            setLoading(false)
        }
    };

    // Export as PDF
    const exportToPDF = () => {
        const doc = new jsPDF();

        // Title
        doc.setFontSize(18);
        doc.text("Payment Report", 14, 20);

        // Date range
        doc.setFontSize(10);
        doc.text(
            `Date Range: ${format(dateRange[0], "MMM dd, yyyy")} - ${format(dateRange[1], "MMM dd, yyyy")}`,
            14,
            28
        );

        // Totals by currency
        let y = 36;
        doc.setFontSize(12);
        doc.text("Totals by Currency", 14, y);

        y += 4;
        Object.keys(totalsByCurrency).forEach((cur) => {
            doc.setFontSize(10);
            doc.text(
                `${cur} | Total: ${totalsByCurrency[cur]} | Avg: ${averageByCurrency[cur]} | Max: ${highestByCurrency[cur]}`,
                14,
                y += 6
            );
        });

        // Category percentage summary
        y += 10;
        doc.setFontSize(12);
        doc.text("Category Breakdown", 14, y);

        autoTable(doc, {
            startY: y + 4,
            head: [["Category", "Total (SYP)", "Percentage"]],
            body: Object.entries(percentagePerCategory).map(
                ([category, data]) => [
                    category,
                    data.total_syp.toLocaleString(),
                    `${data.percentage}%`,
                ]
            ),
        });

        // Transactions table
        autoTable(doc, {
            startY: doc.lastAutoTable.finalY + 10,
            head: [["Date", "Category", "Amount", "Currency", "Note"]],
            body: transactions.map((tx) => [
                format(new Date(tx.date), "MMM dd, yyyy"),
                tx.category,
                tx.amount.toLocaleString(),
                tx.currency,
                tx.note ?? "-",
            ]),
            theme: "striped",
        });

        doc.save("payment-report.pdf");
    };

    // Export as Excel
    const exportToExcel = () => {
        const workbook = XLSX.utils.book_new();

        const transactionsSheet = XLSX.utils.json_to_sheet(
            transactions.map(tx => ({
                Date: format(new Date(tx.date), "MMM dd, yyyy"),
                Category: tx.category,
                Amount: tx.amount,
                Currency: tx.currency,
                Note: tx.note ?? "",
            }))
        );
        XLSX.utils.book_append_sheet(workbook, transactionsSheet, "Transactions");

        const categorySheet = XLSX.utils.json_to_sheet(
            Object.entries(percentagePerCategory).map(([category, data]) => ({
                Category: category,
                "Total (SYP)": data.total_syp,
                Percentage: `${data.percentage}%`,
            }))
        );
        XLSX.utils.book_append_sheet(workbook, categorySheet, "Category Breakdown");

        const totalsSheet = XLSX.utils.json_to_sheet(
            Object.keys(totalsByCurrency).map((cur) => ({
                Currency: cur,
                Total: totalsByCurrency[cur],
                Average: averageByCurrency[cur],
                Max: highestByCurrency[cur],
            }))
        );
        XLSX.utils.book_append_sheet(workbook, totalsSheet, "Currency Totals");

        XLSX.writeFile(workbook, "payment-report.xlsx");
    };

    // Print reports
    const printReport = () => {
        const win = window.open("", "_blank");

        win.document.write(`
    <html>
    <head>
        <title>Payment Report</title>
        <style>
            body { font-family: Arial; padding: 20px; }
            h2 { margin-top: 30px; }
            table { width: 100%; border-collapse: collapse; margin-top: 10px; }
            th, td { border: 1px solid #ddd; padding: 8px; }
            th { background: #f3f4f6; }
        </style>
    </head>
    <body>

        <h1>Payment Report</h1>
        <p><strong>Date Range:</strong>
        ${format(dateRange[0], "MMM dd, yyyy")} - ${format(dateRange[1], "MMM dd, yyyy")}</p>

        <h2>Category Breakdown</h2>
        <table>
            <tr><th>Category</th><th>Total (SYP)</th><th>Percentage</th></tr>
            ${Object.entries(percentagePerCategory).map(
            ([cat, data]) =>
                `<tr>
                        <td>${cat}</td>
                        <td>${data.total_syp.toLocaleString()}</td>
                        <td>${data.percentage}%</td>
                    </tr>`
        ).join("")}
        </table>

        <h2>Transactions</h2>
        <table>
            <tr>
                <th>Date</th><th>Category</th><th>Amount</th><th>Currency</th><th>Note</th>
            </tr>
            ${transactions.map(tx => `
                <tr>
                    <td>${format(new Date(tx.date), "MMM dd, yyyy")}</td>
                    <td>${tx.category}</td>
                    <td>${tx.amount.toLocaleString()}</td>
                    <td>${tx.currency}</td>
                    <td>${tx.note ?? "-"}</td>
                </tr>
            `).join("")}
        </table>

    </body>
    </html>
    `);

        win.document.close();
        win.print();
    };

    // Format dates for date inputs
    const formatDateForInput = (date) => {
        return format(date, 'yyyy-MM-dd');
    };

    const toggleCategory = (category) => {
        setSelectedCategories(prev =>
            prev.includes(category)
                ? prev.filter(c => c !== category)
                : [...prev, category]
        );
    };

    const categoryPercentageData = React.useMemo(() => {
        console.log(Object.entries(percentagePerCategory))
        return Object.entries(percentagePerCategory).map(
            ([category, data]) => ({
                category,
                value: data.total_syp,
                percentage: data.percentage,
                color: categoryConfig[category]?.color || "#999",
                icon: categoryConfig[category]?.icon || "📦",
            })
        );
    }, [percentagePerCategory]);

    const reportCardsLenght = React.useMemo(() => {
        return Object.entries(totalsByCurrency).length || 1
    }, [totalsByCurrency])

    return (
        < >
            <div className="content">
                {/* Header */}
                <div className="mb-8">
                    <div className="flex flex-col md:flex-row md:items-center justify-between mb-6">
                        <h3 className="text-text-primary! text-2xl m-0">
                            Track and analyze your spending by category
                        </h3>

                        {/* exports buttons */}
                        <div className="flex flex-wrap items-center gap-2 mt-4 md:mt-0">
                            <button
                                onClick={exportToPDF}
                                className="text-small px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition flex items-center gap-2"
                                disabled={transactions.length === 0}
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                PDF
                            </button>

                            <button
                                onClick={exportToExcel}
                                className="px-4 py-2 bg-green-500 text-white rounded-lg hover:bg-green-600 transition flex items-center gap-2"
                                disabled={transactions.length === 0}
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                                </svg>
                                Excel
                            </button>

                            <button
                                onClick={printReport}
                                className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition flex items-center gap-2"
                                disabled={transactions.length === 0}
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                                </svg>
                                Print
                            </button>

                            <button
                                onClick={fetchData}
                                className="px-4 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition flex items-center gap-2"
                            >
                                <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                                </svg>
                                Refresh
                            </button>
                        </div>
                    </div>

                    {/* Filters */}
                    <div className="main-card mb-6">
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 gap-4">
                            {/* Date Range */}
                            <div className=' flex flex-col gap-4'>
                                <div>
                                    <label className="block text-normal font-medium text-text-dark! mb-2">
                                        Date Range
                                    </label>
                                    <div className="flex flex-col md:flex-row gap-2">
                                        <input
                                            type="date"
                                            value={formatDateForInput(dateRange[0])}
                                            onChange={(e) => setDateRange([new Date(e.target.value), dateRange[1]])}
                                            className="input-class w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                        <span className="self-center text-medium text-grey">to</span>
                                        <input
                                            type="date"
                                            value={formatDateForInput(dateRange[1])}
                                            onChange={(e) => setDateRange([dateRange[0], new Date(e.target.value)])}
                                            className=" input-class w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                        />
                                    </div>
                                </div>

                                {/* Search */}
                                <div>
                                    <label className="block text-normal font-medium text-text-dark! mb-2">
                                        Search Transactions
                                    </label>
                                    <input
                                        type="text"
                                        placeholder="Search by description or category..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="input-class w-full p-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                                    />
                                </div>

                                {/* View Content Type */}
                                <div>
                                    <label className="block text-normal font-medium text-text-dark! mb-2">
                                        View Type
                                    </label>
                                    <div className="flex gap-2">
                                        {['chart', 'table', 'both'].map(type => (
                                            <button
                                                key={type}
                                                onClick={() => setViewType(type)}
                                                className={`flex-1 text-small! py-2 px-3 rounded-lg transition ${viewType === type
                                                    ? 'bg-accent-primary text-white'
                                                    : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                    }`}
                                            >
                                                {type.charAt(0).toUpperCase() + type.slice(1)}
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>

                            {/* Category Filter */}
                            <div className=''>
                                <label className="block text-normal font-medium text-text-dark! mb-2">
                                    Categories
                                </label>

                                <div className="grid grid-cols-2 gap-2 h-72 overflow-y-auto border border-gray-300 rounded-lg p-2">
                                    {Object.keys(categoryConfig).map(category => {
                                        const isChecked = selectedCategories.includes(category);

                                        return (
                                            <div key={category}
                                                className={`flex items-center gap-2  rounded cursor-pointer transition
                                                    ${isChecked
                                                        ? 'bg-blue-50 border border-blue-300'
                                                        : 'hover:bg-gray-50'
                                                    }`
                                                }>
                                                <Checkbox
                                                    checked={isChecked}
                                                    onChange={() => toggleCategory(category)}
                                                    slotProps={{
                                                        input: { 'aria-label': 'controlled' },
                                                    }}
                                                    sx={{
                                                        color: 'var(--accent-primary)',
                                                        '&.Mui-checked': {
                                                            color: 'var(--accent-primary)',
                                                        },
                                                        '& .MuiSvgIcon-root': { fontSize: 20 }
                                                    }}
                                                />

                                                <span className="text-2xl">
                                                    {categoryConfig[category].icon}
                                                </span>

                                                <span className="text-medium text-grey">
                                                    {category}
                                                </span>
                                            </div>
                                        )
                                    })}
                                </div>

                                {/* Selected categories list */}
                                {selectedCategories.length > 0 && (
                                    <div className="flex flex-wrap gap-2 mt-2">
                                        {selectedCategories.map(cat => (
                                            <span
                                                key={cat}
                                                className="px-2 py-1 text-small rounded-full bg-blue-100 text-blue-700 flex items-center gap-1"
                                            >
                                                {categoryConfig[cat]?.icon} {cat}
                                                <button
                                                    onClick={() => toggleCategory(cat)}
                                                    className="mx-2! text-medium! text-blue-500 hover:text-blue-700"
                                                >
                                                    ×
                                                </button>
                                            </span>
                                        ))}
                                    </div>
                                )}
                                <div className='flex items-center justify-between mt-2'>
                                    <button
                                        onClick={() =>
                                            setSelectedCategories(Object.keys(categoryConfig))
                                        }
                                        className="text-small! text-grey hover:underline"
                                    >
                                        Select all
                                    </button>

                                    {selectedCategories.length > 0 && (
                                        <button
                                            onClick={() => setSelectedCategories([])}
                                            className="mt-2 me-2 text-small! text-danger hover:underline"
                                        >
                                            Clear all
                                        </button>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>



                {loading &&
                    <div className='flex justify-center size-full'><span className="loader">Load&nbsp;ng</span></div>
                }

                {(error && error !== "" && !loading) && (
                    <div className="text-red-500 text-large text-center py-4">{error}</div>
                )}

                {/* Main Content Area */}
                {!loading && transactions?.length === 0 && (
                    <div className="main-card text-center">
                        <svg className="w-16 h-16 mx-auto text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <h3 className="mt-4 text-lg font-medium text-text-dark">No transactions found</h3>
                    </div>
                )}

                {(!loading && error === "") &&
                    <>
                        {/* Stats cards */}
                        <div className={`grid md:grid-cols-${reportCardsLenght > 2 ? '2' : reportCardsLenght} lg:grid-cols-${reportCardsLenght > 3 ? '3' : reportCardsLenght} gap-6 mb-8`}>
                            {Object.entries(totalsByCurrency).map(([cur, total]) => (
                                <ReportsCard title={`Total ${cur}`} amount={total}
                                    title2={`Avg:`} amount2={averageByCurrency[cur]}
                                    title3={`Max:`} amount3={highestByCurrency[cur]}
                                    image="/public/images/wallet.png"
                                    className2='flex-row! items-center!'
                                    className='grid grid-cols-[40px_1fr] items-center!'
                                />
                            ))}
                        </div>

                        {/* Charts Section */}
                        {(viewType === 'chart' || viewType === 'both') && (
                            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-8 auto-rows-fr">
                                {/* Main Chart */}
                                <div className={`flex flex-col h-[420px] main-card rounded-xl shadow p-6`}>
                                    <div className="flex justify-between items-center mb-6">
                                        <h2 className="text-normal font-medium text-text-dark!">Spending by Category</h2>
                                        <div className="flex gap-2">
                                            {['bar', 'pie'].map(type => (
                                                <button
                                                    key={type}
                                                    onClick={() => setChartType(type)}
                                                    className={`px-3 py-1 rounded-lg text-small! transition ${chartType === type
                                                        ? 'bg-accent-primary text-white'
                                                        : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                                        }`}
                                                >
                                                    {type.charAt(0).toUpperCase() + type.slice(1)}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Charts */}
                                    <div className="flex-1 min-h-0">
                                        <ResponsiveContainer width="100%" height="100%">
                                            {/* Bar chart */}
                                            {chartType === 'bar' && categoryPercentageData.length > 0 && (
                                                <BarChart data={categoryPercentageData}>
                                                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                                                    <XAxis dataKey="category" tick={{ fontSize: 14, fill: "#6b7280" }} />
                                                    <YAxis tick={{ fontSize: 14, fill: "#6b7280" }} />
                                                    <Tooltip
                                                        contentStyle={{
                                                            backgroundColor: "var(--bg-primary)",
                                                            border: "1px solid #e5e7eb",
                                                            borderRadius: "8px",
                                                            fontSize: "14px",
                                                            color: "var(--text-primary)"
                                                        }}
                                                        formatter={(value) => [`${value.toLocaleString()} SYP`, "Total"]}
                                                    />
                                                    <Bar dataKey="value">
                                                        {categoryPercentageData.map((entry, index) => (
                                                            <Cell key={index} fill={entry.color} />
                                                        ))}
                                                    </Bar>
                                                </BarChart>
                                            )}

                                            {/* Pie chart */}
                                            {chartType === 'pie' && categoryPercentageData.length > 0 && (
                                                <PieChart>
                                                    <Pie
                                                        data={categoryPercentageData}
                                                        cx="50%"
                                                        cy="50%"
                                                        dataKey="value"
                                                        nameKey="category"
                                                        labelLine={false}
                                                        label={({ category, percentage }) =>
                                                            `${category}: ${percentage}%`
                                                        }
                                                        outerRadius={80}
                                                        fill="#8884d8"
                                                    >
                                                        {categoryPercentageData.map((entry, index) => (
                                                            <Cell key={index} fill={entry.color} />
                                                        ))}
                                                    </Pie>
                                                    <Tooltip
                                                        contentStyle={{
                                                            backgroundColor: "var(--bg-primary)",
                                                            border: "1px solid #e5e7eb",
                                                            borderRadius: "8px",
                                                            fontSize: "14px",
                                                            color: "var(--text-primary)"
                                                        }}
                                                        formatter={(value) => [`${value.toLocaleString()} SYP`, "Total"]}
                                                    />
                                                    <Legend />
                                                </PieChart>
                                            )}
                                        </ResponsiveContainer>
                                    </div>
                                </div>

                                {/* Category Breakdown */}
                                <div className="main-card rounded-xl shadow p-6 flex flex-col h-[420px]">
                                    <h2 className="text-normal font-medium text-text-dark! mb-6">Category Breakdown</h2>
                                    <div className="flex-1 min-h-0 space-y-4 overflow-y-auto pr-2">
                                        {categoryPercentageData.map((item, index) => (
                                            <div key={index} className="space-y-2">
                                                <div className="flex justify-between items-center">
                                                    <div className="flex items-center gap-2">
                                                        <span className="text-medium"> {item.icon || "📦"}</span>
                                                        <span className="font-medium text-medium text-text-primary!">
                                                            {item.category}
                                                        </span>
                                                    </div>
                                                    <span className="font-bold text-medium text-text-primary!">
                                                        {item.value.toLocaleString()} SYP
                                                    </span>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                    <div className="flex-1 h-2 bg-bg-grey rounded-full overflow-hidden">
                                                        <div
                                                            className="h-full  rounded-full"
                                                            style={{
                                                                width: `${item.percentage}%`,
                                                                backgroundColor: item.color,
                                                            }}
                                                        />
                                                    </div>
                                                    <span className="text-small text-grey w-12 text-right">
                                                        {item.percentage.toFixed(1)}%
                                                    </span>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        )}


                        {/* Transactions Table */}
                        {(viewType === 'table' || viewType === 'both') && (
                            <div className="main-card rounded-xl shadow overflow-hidden">
                                <div className="border-b">
                                    <h2 className="text-normal font-medium text-text-dark!">Transactions</h2>
                                    <p className="text-grey text-small mt-1">
                                        Showing {transactions.length} transaction{transactions.length !== 1 ? 's' : ''}
                                    </p>
                                </div>

                                <div className="overflow-x-auto">
                                    <table className="w-full reports-table">
                                        <thead className="bg-bg-grey">
                                            <tr>
                                                <th>
                                                    Date
                                                </th>
                                                <th  >
                                                    Category
                                                </th>
                                                <th  >
                                                    Amount
                                                </th>
                                                <th  >
                                                    Currency
                                                </th>
                                                <th  >
                                                    Note
                                                </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-gray-200">
                                            {transactions.map((item) => (
                                                <tr key={item.id} className="hover:bg-bg-grey transition">
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="text-medium text-text-dark">
                                                            {format(new Date(item.date), 'MMM dd, yyyy')}
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <div className="flex items-center">
                                                            <div
                                                                className="w-3 h-3 rounded-full mr-2"
                                                                style={{ backgroundColor: categoryConfig[item.category]?.color }}
                                                            />
                                                            <span className="text-medium font-medium text-text-dark">
                                                                {item.category}
                                                            </span>
                                                        </div>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="text-medium font-bold text-text-dark">
                                                            ${parseFloat(item.amount).toFixed(2)}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4 whitespace-nowrap">
                                                        <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-medium font-medium bg-blue-100 text-blue-800">
                                                            {item.currency}
                                                        </span>
                                                    </td>
                                                    <td className="px-6 py-4">
                                                        <div className="text-medium text-text-dark">{item.note}</div>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            </div>
                        )}
                    </>
                }
            </div>
        </ >
    );
};

export default PaymentReportPage;

