import React from 'react'

function DashReportCard({
    title,
    value,
    description,
    color = "blue",
    icon = null,
    change = null,
    className = "",
}) {
    const borderColor = {
        blue: "border-l-blue-500!",
        green: "border-l-green-500!",
        orange: "border-l-orange-500!",
        red: "border-l-red-500!",
        purple: "border-l-purple-500!",
        yellow: "border-l-yellow-500!",
    }[color]

    const iconColor = {
        blue: "bg-blue-100 text-blue-600",
        green: "bg-green-100 text-green-600",
        orange: "bg-orange-100 text-orange-600",
        red: "bg-red-100 text-red-600",
        purple: "bg-purple-100 text-purple-600",
        yellow: "bg-yellow-100 text-yellow-600",
    }[color]

    return (
        <div
            className={`main-card rounded-xl shadow-sm shadow-black/25 border-solid! border-l-4! p-4 hover:-translate-y-1.5
                transition-transform duration-200 ${borderColor} ${className ? ' flex justify-between' : ""}`}
        >
            <div className={`${className ? ' flex items-start gap-3' : ""}`}>
                {(icon || (change && className !== 'flex')) && (
                    <div className="flex justify-between items-center">
                        {icon && (
                            <div className={`p-3 rounded-lg ${iconColor}`}>
                                {icon}
                            </div>
                        )}
                        {(change && className !== 'flex') && (
                            <div
                                className={`text-medium font-medium ${change.startsWith("+") ? "text-green-600" : "text-red-600"
                                    }`}
                            >
                                {change}
                            </div>
                        )}
                    </div>
                )}
                <div className={`${className === 'flex' ? 'mt-0!' : 'mt-3!'}`}>
                    <p className="text-medium text-grey! mb-0!">{title}</p>
                    <h3 className="text-large! font-bold text-text-dark! mb-0!">{value}</h3>
                    {description && (
                        <p className="text-small text-gray-400 mb-0!">{description}</p>
                    )}
                </div>
            </div>

            {(change && className === 'flex') && (
                <div
                    className={`text-medium font-medium ${change.startsWith("+") ? "text-green-600" : "text-red-600"
                        }`}
                >
                    {change}
                </div>
            )}
        </div>
    )
}

export default DashReportCard