import React, { useEffect, useState } from "react";
import CardList from "./CardList";
import CardActions from "./CardActions";
import CardDetailsModal from "./CardDetailsModal";
import RequestCardModal from "./RequestCardModal";
import { MainBtn } from "@/components/components/Buttons/ButtonComp";

export default function CreditCards() {
    const [cards, setCards] = useState([]);
    const [selectedCard, setSelectedCard] = useState(null);
    const [openDetails, setOpenDetails] = useState(false);
    const [openRequest, setOpenRequest] = useState(false);

    useEffect(() => {
        // TODO: fetch cards from API
        setCards([
            {
                id: 1,
                card_number: "**** **** **** 1234",
                status: "active", // or "frozen"
                balance: 2500,
                currency: "USD",
                transactions: [
                    {
                        date: "2025-12-01",
                        type: "Payment",
                        amount: 120,
                        currency: "USD",
                        status: "success",
                    },
                    {
                        date: "2025-12-03",
                        type: "Transfer",
                        amount: 300,
                        currency: "USD",
                        status: "failed",
                    },
                ],
            },
        ]);
    }, []);

    return (
        < >
            <div className="space-y-6">
                <h2 className="text-xl font-semibold">Credit Cards</h2>

                <CardList
                    cards={cards}
                    selected={selectedCard}
                    onSelect={(card) => {
                        setSelectedCard(card);
                        setOpenDetails(true);
                    }}
                />

                {selectedCard && (
                    <CardActions card={selectedCard} />
                )}

                <MainBtn
                    details={{
                        title: "Request New Card",
                        classes: "main-btn",
                        onclick: () => setOpenRequest(true),
                    }}
                />
            </div>

            <CardDetailsModal
                open={openDetails}
                card={selectedCard}
                onClose={() => setOpenDetails(false)}
            />

            <RequestCardModal
                open={openRequest}
                onClose={() => setOpenRequest(false)}
            />
        </ >
    );
}
