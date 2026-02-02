import FormDialog from "@/components/Modals/FormDialog";
import Select from "@/components/components/Select/Select";

export default function RequestCardModal({ open, onClose }) {
    return (
        <FormDialog open={open} onClose={onClose} title="Request Credit Card">
            <form className="space-y-4">
                <Select
                    label="Card Type"
                    options={["Visa", "MasterCard"]}
                    def="Select Card Type"
                />

                <div>
                    <label className="block mb-1">Requested Limit</label>
                    <input
                        type="number"
                        className="w-full border rounded p-2"
                    />
                </div>

                <div className="flex justify-end gap-2">
                    <button type="button" onClick={onClose} className="cancel-btn">
                        Cancel
                    </button>
                    <button type="submit" className="confirm-btn">
                        Submit Request
                    </button>
                </div>
            </form>
        </FormDialog>
    );
}
