import FormDialog from "@/components/Modals/FormDialog";
import CardTransactionsTable from "./CardTransactionsTable";

export default function CardTransactionsModal({
    open,
    onClose,
    transactions,
}) {
    return (
        <FormDialog open={open} onClose={onClose} title="Card Transactions">
            <CardTransactionsTable transactions={transactions} />
        </FormDialog>
    );
}
