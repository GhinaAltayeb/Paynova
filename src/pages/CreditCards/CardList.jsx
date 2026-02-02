import CreditCardItem from "./CreditCardItem";

export default function CardList({ cards, selected, onSelect }) {
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {cards.map((card) => (
                <CreditCardItem
                    key={card.id}
                    card={card}
                    active={selected?.id === card.id}
                    onClick={() => onSelect(card)}
                />
            ))}
        </div>
    );
}
