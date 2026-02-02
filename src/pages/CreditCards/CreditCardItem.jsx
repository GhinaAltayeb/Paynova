export default function CreditCardItem({ card, onClick, active }) {
    return (
        <div
            onClick={onClick}
            className={`cursor-pointer p-5 rounded-xl shadow-md transition-all
        ${active ? "ring-2 ring-accent-primary" : "hover:scale-[1.02]"}
        bg-gradient-to-br from-gray-800 to-gray-900 text-white`}
        >
            <div className="flex justify-between items-center">
                <span className="text-sm opacity-80">{card.card_type}</span>
                <span className={`text-xs px-2 py-1 rounded-full 
          ${card.status === "active" ? "bg-green-500" : "bg-red-500"}`}>
                    {card.status}
                </span>
            </div>

            <div className="mt-6 text-lg tracking-widest">
                {card.card_number}
            </div>

            <div className="flex justify-between mt-6 text-sm">
                <div>
                    <p className="opacity-70">Card Holder</p>
                    <p>{card.holder}</p>
                </div>
                <div>
                    <p className="opacity-70">Expiry</p>
                    <p>{card.expiry}</p>
                </div>
            </div>
        </div>
    );
}
