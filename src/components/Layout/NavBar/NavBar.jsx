import React, { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router';

import Nav from 'react-bootstrap/Nav';
import Switch from '@mui/material/Switch';
import { styled } from '@mui/material/styles';

import { useUser } from '@/UseContext/User';
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"

import { HiOutlineUserCircle } from "react-icons/hi2";
import { PiBellRinging } from "react-icons/pi";

import './NavBar.css'
function NavBar() {
    const location = useLocation()
    const navigate = useNavigate()
    const { user, accounts, accountID, setAccountID, setAccountNum, setAccountName, logout, logoutLoading, logoutError, setLogoutError } = useUser()
    const [dropdownOpen, setDropdownOpen] = useState(false)

    return (
        <Nav className='navbar px-6! py-6! flex justify-between items-center border-b-grey/50 border-b'>
            <h1 className='text-text-primary! capitalize'>{location.pathname === "/" ? "Home" : location.pathname.slice(1)}</h1>
            <div className='grid grid-cols-[80px_1fr] justify-items-center gap-3.5'>
                <ThemeToggle />
                {/* <button className='alert-btn'>
                    <Avatar className='w-16! h-14! flex items-center justify-center'>
                        <PiBellRinging size={25} className=" text-text-primary" />
                    </Avatar>
                </button> */}
                <DropdownMenu open={dropdownOpen} onOpenChange={setDropdownOpen}>
                    <DropdownMenuTrigger className='focus-visible:border-none! menu flex items-center gap-3' >
                        <Avatar className='size-14!' >
                            <AvatarFallback className="bg-transparent!">
                                <HiOutlineUserCircle className='size-14 stroke-text-dark!' />
                            </AvatarFallback>
                        </Avatar>
                        <div className='flex-col items-start hidden md:flex'>
                            <h4 className='mb-0 text-text-primary! text-medium!'>{user?.first_name} {user?.last_name}</h4>
                            <span className='text-grey text-small!'>{user?.email}</span>
                        </div>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="drop-down-content">
                        <DropdownMenuLabel className="text-medium! text-text-primary">My Account</DropdownMenuLabel>
                        <DropdownMenuSeparator />
                        {accounts.length > 1 &&
                            accounts
                                .filter(account => account.id != accountID)
                                .map(account => (
                                    <DropdownMenuItem
                                        key={account.id || account.id}
                                        className="navbr-manu-li"
                                        onClick={() => {
                                            console.log(account)
                                            sessionStorage.setItem("current_account", account.id)
                                            setAccountID(account.id)
                                            setAccountNum(account.account_number)
                                            setAccountName(account.name)
                                        }}
                                    >
                                        {account.name}
                                    </DropdownMenuItem>
                                ))
                        }
                        <DropdownMenuItem
                            className="navbr-manu-li"
                            onClick={() => navigate('/profile')}
                        >
                            Profile
                        </DropdownMenuItem>

                        <DropdownMenuItem
                            className="navbr-manu-li cursor-pointer"
                            onSelect={(e) => {
                                e.preventDefault();
                            }}
                            onClick={() => {
                                setDropdownOpen(false);
                                logout()
                            }}
                            disabled={logoutLoading}
                        >
                            {logoutLoading ? "Logging out..." : "Logout"}
                        </DropdownMenuItem>
                    </DropdownMenuContent>
                </DropdownMenu>
            </div>
        </Nav >
    )
}

export default NavBar

function ThemeToggle() {
    const [darkMode, setDarkMode] = useState(localStorage.getItem("theme") === "dark" || false);

    // Custom styled Material UI switch
    const MaterialUISwitch = styled(Switch)(({ theme }) => ({
        width: 80,
        height: 34,
        padding: 7,
        '& .MuiSwitch-switchBase': {
            margin: 1,
            padding: 0,
            transform: 'translateX(6px)',
            '&.Mui-checked': {
                color: '#fff',
                transform: 'translateX(40px)',
                '& .MuiSwitch-thumb:before': {
                    backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" viewBox="0 0 20 20"><path fill="${encodeURIComponent(
                        '#fff',
                    )}" d="M4.2 2.5l-.7 1.8-1.8.7 1.8.7.7 1.8.6-1.8L6.7 5l-1.9-.7-.6-1.8zm15 8.3a6.7 6.7 0 11-6.6-6.6 5.8 5.8 0 006.6 6.6z"/></svg>')`,
                },
                '& + .MuiSwitch-track': {
                    opacity: 1,
                    backgroundColor: '#aab4be',
                    ...theme.applyStyles('dark', {
                        backgroundColor: '#8796A5',
                    }),
                },
            },
        },
        '& .MuiSwitch-thumb': {
            backgroundColor: '#001e3c',
            width: 32,
            height: 32,
            '&::before': {
                content: "''",
                position: 'absolute',
                width: '100%',
                height: '100%',
                left: 0,
                top: 0,
                backgroundRepeat: 'no-repeat',
                backgroundPosition: 'center',
                backgroundImage: `url('data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" height="20" width="20" viewBox="0 0 20 20"><path fill="${encodeURIComponent(
                    '#fff',
                )}" d="M9.305 1.667V3.75h1.389V1.667h-1.39zm-4.707 1.95l-.982.982L5.09 6.072l.982-.982-1.473-1.473zm10.802 0L13.927 5.09l.982.982 1.473-1.473-.982-.982zM10 5.139a4.872 4.872 0 00-4.862 4.86A4.872 4.872 0 0010 14.862 4.872 4.872 0 0014.86 10 4.872 4.872 0 0010 5.139zm0 1.389A3.462 3.462 0 0113.471 10a3.462 3.462 0 01-3.473 3.472A3.462 3.462 0 016.527 10 3.462 3.462 0 0110 6.528zM1.665 9.305v1.39h2.083v-1.39H1.666zm14.583 0v1.39h2.084v-1.39h-2.084zM5.09 13.928L3.616 15.4l.982.982 1.473-1.473-.982-.982zm9.82 0l-.982.982 1.473 1.473.982-.982-1.473-1.473zM9.305 16.25v2.083h1.389V16.25h-1.39z"/></svg>')`,
            },
            ...theme.applyStyles('dark', {
                backgroundColor: '#003892',
            }),
        },
        '& .MuiSwitch-track': {
            opacity: 1,
            backgroundColor: '#aab4be',
            borderRadius: 20 / 2,
            ...theme.applyStyles('dark', {
                backgroundColor: '#8796A5',
            }),
        },
    }));

    // load the theme
    useEffect(() => {
        const saved = localStorage.getItem("theme") === "dark";
        setDarkMode(saved);
        document.documentElement.classList.toggle("dark", saved);
        document.body.classList.toggle("dark", saved);
    }, [])

    // handle theme toggle 
    const handleToggle = (event) => {
        const checked = event.target.checked;
        setDarkMode(checked);
        document.documentElement.classList.toggle("dark", checked);
        document.body.classList.toggle("dark", checked);
        localStorage.setItem("theme", checked ? "dark" : "light");
    }

    return (
        <MaterialUISwitch
            checked={darkMode}
            onChange={handleToggle}
            sx={{}}
        />
    )
}
