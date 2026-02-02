import { useState } from "react";

function AlertsPanel({ alerts = [] }) {
    const ALERT_TYPES = {
        warning: {
            bg: "bg-yellow-50",
            text: "text-yellow-800",
            border: "border-yellow-300",
            icon: "⚠️",
        },
        danger: {
            bg: "bg-red-50",
            text: "text-red-700",
            border: "border-red-300",
            icon: "🚨",
        },
        info: {
            bg: "bg-blue-50",
            text: "text-blue-700",
            border: "border-blue-300",
            icon: "ℹ️",
        },
    };

    const [dismissed, setDismissed] = useState([]);

    const visibleAlerts = alerts.filter(
        (a) => !dismissed.includes(a.id)
    );

    if (visibleAlerts.length === 0) return null;

    return (
        <div className="main-card flex flex-col gap-3">
            <h3 className={`main-title`}>
                Recent Alerts
            </h3>
            {visibleAlerts.map((alert) => {
                const style = ALERT_TYPES[alert.type];

                return (
                    <div
                        key={alert.id}
                        className={`flex items-start justify-between gap-3 rounded-lg border-solid border-l-4! p-4 ${style.bg} ${style.border}`}
                    >
                        <div className="flex items-start gap-3">
                            <span className="text-medium mt-1">{style.icon}</span>
                            <div>
                                <p className={`m-0 font-medium text-normal! ${style.text}`}>
                                    {alert.title}
                                </p>
                                <p className={`m-0 text-small ${style.text}`}>
                                    {alert.message}
                                </p>
                            </div>
                        </div>

                        <button
                            onClick={() =>
                                setDismissed((prev) => [...prev, alert.id])
                            }
                            className="text-sm text-gray-500 hover:text-gray-700"
                        >
                            ✕
                        </button>
                    </div>
                );
            })}
        </div>
    );
}

export default AlertsPanel;
