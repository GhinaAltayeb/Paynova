import React, { useEffect, useRef, useState } from 'react'
import AppSideBar from '@/components/Layout/AppSideBar/AppSideBar'
import Footer from '@/components/Layout/Footer/Footer'
import NavBar from './NavBar/NavBar'
import ChatModal from '../Features/ChatBot/ChatModal';
import { Toaster } from "sonner";
import "sonner";
import { useUser } from '@/UseContext/User';
import { Outlet } from "react-router-dom";
import Chat from '../Features/ChatBot/Chat';

function Layout({ children }) {
    const [openChat, setOpenChat] = useState(false);
    const [isCollapsed, setIsCollapsed] = useState(() => {
        const saved = localStorage.getItem("sidebarCollapsed")
        return saved ? JSON.parse(saved) : window.innerWidth <= 992
    });
    const { role } = useUser();
    const isDashboard = role !== "claient";

    return (
        <div className='flex min-h-screen'>
            <AppSideBar collapsed={isCollapsed} setCollapsed={setIsCollapsed} />

            <div className=
                {`flex flex-col flex-1 min-w-0 
                ${isCollapsed ? 'pl-[80px]' : 'min-md:pl-[280px]'}
                `}
            >
                <NavBar />
                <main className='my-content flex-1 px-6! py-4  relative'>
                    <Outlet />
                    <Toaster richColors position="top-right" />
                    {!isDashboard && (
                        <Chat open={openChat} onClose={() => setOpenChat(false)} />
                    )}
                </main>
                <Footer />
            </div>
        </div>
    )
}

export default Layout
