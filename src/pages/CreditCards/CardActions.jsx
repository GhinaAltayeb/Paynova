import { useState } from "react";
import CardPaymentModal from "./CardPaymentModal";
import CardTransferModal from "./CardTransferModal";
import CardTransactionsModal from "./CardTransactionsModal";
import FreezeCardModal from "./FreezeCardModal";

export default function CardActions({ card }) {
    const [payOpen, setPayOpen] = useState(false);
    const [transferOpen, setTransferOpen] = useState(false);
    const [transactionsOpen, setTransactionsOpen] = useState(false);
    const [freezeOpen, setFreezeOpen] = useState(false);
    const [loading, setLoading] = useState(false);

    const isFrozen = card.status === "frozen";

    // 🔄 Freeze / Unfreeze handler
    const handleFreezeToggle = async () => {
        setLoading(true);

        try {
            // 🔴 replace with real API later
            await new Promise((r) => setTimeout(r, 800));

            card.status = isFrozen ? "active" : "frozen";
            setFreezeOpen(false);
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            <div className="flex gap-3 flex-wrap">
                {/* Pay */}
                <button
                    onClick={() => setPayOpen(true)}
                    className="confirm-btn"
                    disabled={isFrozen}
                >
                    Pay
                </button>

                {/* Transfer */}
                <button
                    onClick={() => setTransferOpen(true)}
                    className="confirm-btn"
                    disabled={isFrozen}
                >
                    Transfer
                </button>

                {/* Transactions ✅ FIXED */}
                <button
                    onClick={() => setTransactionsOpen(true)}
                    className="confirm-btn"
                >
                    Transactions
                </button>

                {/* Freeze / Unfreeze */}
                <button
                    onClick={() => setFreezeOpen(true)}
                    className={`confirm-btn ${isFrozen ? "bg-green-600" : "bg-red-600"
                        }`}
                >
                    {isFrozen ? "Unfreeze Card" : "Freeze Card"}
                </button>
            </div>

            {/* Modals */}
            <CardPaymentModal
                open={payOpen}
                onClose={() => setPayOpen(false)}
                card={card}
            />

            <CardTransferModal
                open={transferOpen}
                onClose={() => setTransferOpen(false)}
                card={card}
            />

            <CardTransactionsModal
                open={transactionsOpen}
                onClose={() => setTransactionsOpen(false)}
                transactions={card.transactions || []}
            />

            <FreezeCardModal
                open={freezeOpen}
                onClose={() => setFreezeOpen(false)}
                onConfirm={handleFreezeToggle}
                cardStatus={card.status}
                loading={loading}
            />
        </>
    );
}
