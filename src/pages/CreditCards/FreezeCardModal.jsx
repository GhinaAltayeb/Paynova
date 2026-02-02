import Modals from "@/components/Modals/Modals";
import { IoWarningOutline } from "react-icons/io5";

export default function FreezeCardModal({
    open,
    onClose,
    onConfirm,
    cardStatus,
    loading,
}) {
    const isFrozen = cardStatus === "frozen";

    return (
        <Modals
            open={open}
            icon={<IoWarningOutline />}
            title={isFrozen ? "Unfreeze Card" : "Freeze Card"}
            content={
                isFrozen
                    ? "Unfreezing this card will allow payments and transfers again."
                    : "Freezing this card will block all payments and transfers."
            }
            onClose={onClose}
            onConfirm={onConfirm}
            cancelText="Cancel"
            confirmText={loading ? "Processing..." : isFrozen ? "Unfreeze" : "Freeze"}
            classname={isFrozen ? "bg-[#B5F3C0] text-black" : "bg-bg-danger text-white"}
            loading={loading}
        />
    );
}
