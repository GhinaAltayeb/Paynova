import { formatSalary } from "@/util/format";

export const transactionsColumnDefs = (
) => [
        { field: "id", headerName: "ID", minWidth: 50, hide: true },
        { field: "reference", headerName: "Transaction ID", minWidth: 210 },
        { field: "type", minWidth: 120 },
        {
            field: "amount", filter: "agNumberColumnFilter", minWidth: 120,
            valueFormatter: (params) => {
                if (!params.value) return '';
                return formatSalary(params.value)
            }
        },
        { field: "currency", minWidth: 140 },
        {
            field: "status",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: { values: ["Success", "Pending", "Failed"] },
            minWidth: 140,
            cellStyle: { textAlign: 'center' },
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
        {
            field: "category",
            cellEditor: "agSelectCellEditor",
            minWidth: 140,
            cellRenderer: (params) => (
                <div className="flex items-center">
                    <div
                        className="w-3 h-3 rounded-full mr-2"
                        style={{ backgroundColor: categoryConfig[params.data.category]?.color }}
                    />
                    <span className="text-medium font-medium text-text-dark">
                        {params.data.category}
                    </span>
                </div>
            ),
        },
        {
            field: "date", filter: "agDateColumnFilter",
            minWidth: 120,
            valueGetter: (params) => {
                return params.data.date ? new Date(params.data.date) : null;
            },
            valueFormatter: (params) => {
                if (!params.value) return '';
                return params.value.toLocaleDateString();
            }
        },
        { field: "from_account_number", filter: "agNumberColumnFilter", headerName: "From Account", minWidth: 170 },
        { field: "to_account_number", filter: "agNumberColumnFilter", headerName: "To Account", minWidth: 170 },
    ]

export const cashTransactionsColumnDefs = (
) => [
        { field: "id", headerName: "ID", minWidth: 50, hide: true },
        // { field: "reference", headerName: "Transaction ID", minWidth: 210 },
        { field: "type", minWidth: 120 },
        {
            field: "amount", filter: "agNumberColumnFilter", minWidth: 120,
            valueFormatter: (params) => {
                if (!params.value) return '';
                return formatSalary(params.value)
            }
        },
        { field: "currency", minWidth: 140 },
        {
            field: "status",
            cellEditor: "agSelectCellEditor",
            cellEditorParams: { values: ["Success", "Pending", "Failed"] },
            minWidth: 140,
            cellStyle: { textAlign: 'center' },

            cellRenderer: (params) => (
                <div className="">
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
        {
            field: "date", filter: "agDateColumnFilter",
            minWidth: 120,
            valueGetter: (params) => {
                return params.data.date ? new Date(params.data.date) : null;
            },
            valueFormatter: (params) => {
                if (!params.value) return '';
                return params.value.toLocaleDateString();
            }
        },
    ]

// Category configuration
export const categoryConfig = {
    'Food': { icon: '🍽️', color: '#FF6B6B', bgColor: '#FFF5F5' },
    'Clothes': { icon: '🛍️', color: '#4ECDC4', bgColor: '#F0F9F8' },
    'Transportation': { icon: '🚗', color: '#45B7D1', bgColor: '#F0F9FF' },
    'Entertainment': { icon: '🎬', color: '#FFD166', bgColor: '#FFF9F0' },
    'Health': { icon: '🏥', color: '#EF476F', bgColor: '#FEF0F5' },
    'Education': { icon: '📚', color: '#073B4C', bgColor: '#F0F4F8' },
    'Bills': { icon: '💡', color: '#118AB2', bgColor: '#F0F9FF' },
    'Rent': { icon: '🏠', color: '#96CEB4', bgColor: '#F0F9F4' },
    'Travel': { icon: '✈️', color: '#7209B7', bgColor: '#F8F0FF' },
    'Subscriptions': { icon: '📈', color: '#06D6A0', bgColor: '#F0FDF9' },
    'Other': { icon: '📦', color: '#A0A0A0', bgColor: '#F5F5F5' }
}