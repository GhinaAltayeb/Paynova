import FormDialog from "@/components/Modals/FormDialog";

export default function CardDetailsModal({ open, onClose, card }) {
    if (!card) return null;

    return (
        <FormDialog open={open} onClose={onClose} title="Card Details">
            <div className="space-y-3 text-normal">
                <p><strong>Card Number:</strong> {card.card_number}</p>
                <p><strong>Holder:</strong> {card.holder}</p>
                <p><strong>Expiry:</strong> {card.expiry}</p>
                <p><strong>Credit Limit:</strong> {card.limit}</p>
                <p><strong>Available:</strong> {card.available}</p>
                <p><strong>Status:</strong> {card.status}</p>
            </div>
        </FormDialog>
    );
}
