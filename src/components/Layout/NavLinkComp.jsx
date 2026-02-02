import React from 'react'
import { Routes, Route, NavLink, Link, useLocation } from "react-router";
import Nav from 'react-bootstrap/Nav';
function NavLinkComp(props) {
    let location = useLocation();
    let isActive = location.pathname === props.path
    return (
        <Nav.Link onClick={props.logOut} data-tooltip={props.name} className={`${props.imgPath|| props.icon ? "d-flex gap-3 align-items-center" : ""} ${isActive ? "active" : ""} ${props.classname || ""} ${props.classNameCus || ""}`} to={props.path} as={Link} >
            {props.image ? <img src={props.imgPath} alt="" /> : ""}
            <span>{props.name}</span>
            {props.icon}
        </Nav.Link>
    )
}

export default NavLinkComp
