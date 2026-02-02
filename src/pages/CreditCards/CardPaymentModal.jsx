import FormDialog from "@/components/Modals/FormDialog";
import Select from "@/components/components/Select/Select";

export default function CardPaymentModal({ open, onClose, card }) {
    return (
        <FormDialog open={open} onClose={onClose} title="Pay with Card">
            <form className="space-y-4 glass rounded-xl p-4">
                <p className="text-sm text-text-secondary">
                    Paying using <strong>{card.card_number}</strong>
                </p>

                <div>
                    <label className="block mb-1">Merchant</label>
                    <input className="w-full border rounded p-2" placeholder="Amazon / Store Name" />
                </div>

                <div>
                    <label className="block mb-1">Amount</label>
                    <input type="number" className="w-full border rounded p-2" />
                </div>

                <Select
                    label="Currency"
                    options={["USD", "EUR", "SYP"]}
                    def="Select Currency"
                />

                <div className="flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="cancel-btn">
                        Cancel
                    </button>
                    <button type="submit" className="confirm-btn">
                        Confirm Payment
                    </button>
                </div>
            </form>
        </FormDialog>
    );
}
