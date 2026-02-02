import React from 'react'
import { NavLink } from 'react-router';

export function MainBtn({ details }) {
    const { title, btnTitle, classes, onclick, disabled: dis, icon, image, icon2, type } = details
    return (
        <button
            type={type}
            className={`${classes} ${image ? 'd-flex align-items-center gap-4' : ""} 
            ${icon || icon2 ? 'd-flex align-items-center justify-center gap-3' : ""}`}
            onClick={onclick}
            disabled={dis}
            title={btnTitle}
        >
            {icon} {title} {image ? <img src={image} alt="" /> : ""} {icon2}
        </button>
    )
}
export function MainLink({ details }) {
    const { title, classes, onclick, disabled: dis, path, image, icon, icon2 } = details
    return (
        <NavLink to={path} className={`no-underline! ${classes} ${image ? 'd-flex align-items-center gap-4' : ""} ${icon || icon2 ? 'd-flex align-items-center gap-3' : ""}`}>
            {icon} {title} {image ? <img src={image} alt="" /> : ""} {icon2}
        </NavLink>
    )
}


