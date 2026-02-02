import React from 'react'

function MainCard({ title, cardClass = "", textClass , children }) {
    return (
        <div className={`main-card flex flex-col row-gap-3 ${cardClass}`}>
            {title && (
                <h3 className={`main-title ${textClass}`}>
                    {title}
                </h3>
            )}
            {children}
        </div>
    )
}

export default MainCard
