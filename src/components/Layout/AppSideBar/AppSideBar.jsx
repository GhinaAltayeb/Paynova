import React from 'react'

/* eslint-disable no-unused-vars */
import { useRef, useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router';
import NavLinkComp from '../NavLinkComp';

import Nav from 'react-bootstrap/Nav';
import { Collapse } from "react-bootstrap";

import { GoSidebarExpand } from "react-icons/go";
import { LuLayoutDashboard } from "react-icons/lu";
import { HiOutlineHome, HiOutlineDocumentReport } from "react-icons/hi";
import { GrTransaction, GrLocation, GrServices } from "react-icons/gr";
import { PiTipJarBold } from "react-icons/pi";
import { FiUsers, FiHelpCircle } from "react-icons/fi";
import { RiLogoutCircleLine, RiArrowDropDownLine } from "react-icons/ri";
import { MdCurrencyExchange, MdOutlineAccountCircle, MdPayments } from "react-icons/md";
import { TbSettingsDollar } from "react-icons/tb";
import { GiReceiveMoney } from "react-icons/gi";

import './AppSideBar.css';
import { useUser } from '@/UseContext/User';
import { can } from '@/routes/ProtectedRoute';
import { PERMISSIONS } from '@/util/permissions';


function AppSideBar({ collapsed: isCollapsed, setCollapsed: setIsCollapsed }) {
    const navigate = useNavigate()
    const [openTrans, setOpenTrans] = useState(false);

    const { role, user } = useUser()
    const sidebar = useRef(null)
    const content = useRef(null)
    const toggleSidebarRef = useRef()
    const dashboard = useRef(null)

    // const [isCollapsed, setIsCollapsed] = useState(() => {
    //     const saved = localStorage.getItem("sidebarCollapsed")
    //     return saved ? JSON.parse(saved) : window.innerWidth <= 992
    // });

    const toggleSidebar = useCallback(() => {
        const newState = !isCollapsed
        setIsCollapsed(newState)
        localStorage.setItem("sidebarCollapsed", JSON.stringify(newState))
    }, [isCollapsed])


    useEffect(() => {
        if (sidebar.current && dashboard.current) {
            const action = isCollapsed ? 'add' : 'remove';
            sidebar.current.classList[action]('collapsed');
            dashboard.current.classList[action]('collapsed');
        }
    }, [isCollapsed]);

    const logout = (e) => {
        e.preventDefault()
        if (rememberMe) {
            localStorage.removeItem('username')
            localStorage.removeItem('userID')
            localStorage.removeItem('logout_token')
            localStorage.removeItem('user')
        }
        else {
            sessionStorage.removeItem('username')
            sessionStorage.removeItem('userID')
            sessionStorage.removeItem('logout_token')
            sessionStorage.removeItem('user')
            sessionStorage.removeItem('role')
        }
        navigate('/login', { replace: true })
    }

    return (
        <>
            {!isCollapsed && (
                <div
                    className="fixed inset-0 bg-black/40 z-40 md:hidden"
                    onClick={toggleSidebar}
                />
            )}

            <div
                ref={dashboard}
                className={`
                dashboard
                h-screen
                bg-bg-primary
                transition-all duration-300 ease-in-out
                flex-shrink-0
                fixed top-0 left-0 z-50

                ${isCollapsed ? 'w-[80px]' : 'w-[280px]'}
                ${!isCollapsed ? 'translate-x-0' : 'translate-x-0'}
            `}
            >
                <Nav ref={sidebar} defaultActiveKey="/home"
                    className={`flex-column gap-3 sidebar w-full ${isCollapsed ? 'collapsed gap-2!' : ''}`}>
                    <div className='flex justify-between items-center sidebar-link-logo'>
                        {/* <div className="logo flex items-center gap-3"> */}
                        {/* className=" bg-[url('./images/logo.png')]! bg-no-repeat bg-left bg-contain h-32 w-32" */}
                        <Nav.Link data-tooltip="PayNova" className={`${isCollapsed ? 'order-2! ' : ''} hover:bg-transparent!`} as={Link} to="/">
                            {isCollapsed ? (
                                <img src="./images/ICON2.png" className='h-12' alt="" />
                            ) : (
                                // <div className="flex items-center gap-3">
                                // {/* <img src="./images/ICON3.png" className='h-12' alt="" /> */ }
                                < img src="./images/Logo2.png" className='h-12' alt="" />
                                // </div>
                            )}
                </Nav.Link>
                {/* <h4>Articula</h4> */}
                {/* </div> */}
                <button ref={toggleSidebarRef} className={`border-0 bg-transparent ${isCollapsed ? 'order-1!' : ''}`} onClick={toggleSidebar}>
                    <GoSidebarExpand
                        style={{
                            transform: isCollapsed ? 'rotate(180deg)' : 'rotate(0deg)',
                            transition: 'transform 0.3s ease'
                        }}
                    />
                </button>
            </div>
            {role === 'manager' || role === 'admin' || role === "teller" ?
                <>
                    <NavLinkComp name={"Dashboard"} path={"/dashboard"} icon={<LuLayoutDashboard />} />
                    <NavLinkComp name={"Users"} path={"/users-management"} icon={<FiUsers />} />
                    <NavLinkComp name={"Accounts"} path={"/accounts-management"} icon={<MdOutlineAccountCircle />} />
                    <NavLinkComp name={"Transactions"} path={"/transactions-management"} icon={<GrTransaction />} />
                    <NavLinkComp name={"Branches"} path={"/branches"} icon={<GrLocation />} />
                </> :
                <>
                    <NavLinkComp name={"Home"} path={"/"} icon={<HiOutlineHome />} />
                    <NavLinkComp name={"Transactions"} path={"/transactions"} icon={<GrTransaction />} />
                    <NavLinkComp name={"Pockets"} path={"/pocket"} icon={<PiTipJarBold />} />
                    <NavLinkComp name={"Branches"} path={"/branches"} icon={<GrLocation />} />
                    <NavLinkComp name={"Reports"} path={"/reports"} icon={<HiOutlineDocumentReport />} />
                    <NavLinkComp name={"Payments Reports"} path={"/payments-reports"} icon={<MdPayments />} />
                </>
            }

            {/* collapsible */}
            <div>
                <button
                    data-tooltip="Services"
                    className="nav-link collapse-btn flex  items-center"
                    onClick={() => setOpenTrans(!openTrans)}
                >
                    <GrServices />
                    <span className="justify-between flex-1">
                        Services
                        <RiArrowDropDownLine
                            size={30}
                            className={`transition-transform ${openTrans ? "rotate-180" : ""}`}
                        />
                    </span>
                </button>

                <Collapse in={openTrans}>
                    <div className="ps-4 flex flex-col gap-1">
                        {role === 'manager' || role === 'admin' || role === "teller" ?
                            <>
                                <NavLinkComp name={"Loans"} path={"/loans-management"} icon={<GiReceiveMoney size={23} />} />
                                {can(user, PERMISSIONS.VIEW_LOAN_SETTINGS) && (
                                    <NavLinkComp name={"Loan Settings"} path={"/loan-settings"} icon={< TbSettingsDollar size={23} />} />
                                )}
                                <NavLinkComp name={"Exchanges"} path={"/exchanges-management"} icon={< MdCurrencyExchange size={23} />} />
                            </> :
                            <>
                                <NavLinkComp name={"Exchange Rates"} path={"/exchange-rate"} icon={<MdCurrencyExchange size={23} />} />
                                <NavLinkComp name={"Loans"} path={"/loans"} icon={<GiReceiveMoney size={23} />} />
                            </>
                        }
                    </div>
                </Collapse>
            </div>

            <NavLinkComp classNameCus="mt-auto" name={"Help"} icon={<FiHelpCircle />} path={"/help"} />
            <NavLinkComp name={"Log out"} logOut={logout} icon={<RiLogoutCircleLine />} />
        </Nav >
            </div >
        </>

    );
}


export default AppSideBar
