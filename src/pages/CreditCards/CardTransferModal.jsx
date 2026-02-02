import FormDialog from "@/components/Modals/FormDialog";

export default function CardTransferModal({ open, onClose, card }) {
    return (
        <FormDialog open={open} onClose={onClose} title="Transfer from Card">
            <form className="space-y-4 glass rounded-xl p-4">
                <p className="text-sm text-text-secondary">
                    Transfer from <strong>{card.card_number}</strong>
                </p>

                <div>
                    <label className="block mb-1">To Account Number</label>
                    <input className="w-full border rounded p-2" />
                </div>

                <div>
                    <label className="block mb-1">Amount</label>
                    <input type="number" className="w-full border rounded p-2" />
                </div>

                <div>
                    <label className="block mb-1">Note</label>
                    <textarea className="w-full border rounded p-2" />
                </div>

                <div className="flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="cancel-btn">
                        Cancel
                    </button>
                    <button type="submit" className="confirm-btn">
                        Transfer
                    </button>
                </div>
            </form>
        </FormDialog>
    );
}
