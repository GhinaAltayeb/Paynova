import React, { createContext, useContext, useEffect, useState } from 'react';
import { logout as logoutApi } from '@/lib/Auth';
import { useNavigate } from 'react-router';
import { toast } from "sonner";
import { ROLE_PERMISSIONS } from '@/util/rolePermissions';
import { handleAxiosError } from '@/util/handleAxiosError';

const User = createContext();

export const UserProvider = ({ children }) => {
    const navigate = useNavigate()
    const [user, setUser] = useState(() => {
        const stored = sessionStorage.getItem('user')
        return stored ? JSON.parse(stored) : null
    })

    const [token, setToken] = useState(() => sessionStorage.getItem("token") || "");
    
    const [role, setRole] = useState(() => sessionStorage.getItem("role") || "");
    
    const [accounts, setAccounts] = useState(() => {
        const stored = sessionStorage.getItem("accounts");
        console.log(stored)
        return stored ? JSON.parse(stored) : [];
    });
    const [accountID, setAccountID] = useState(
        JSON.parse(sessionStorage.getItem("current_account")) || ""
    );
    const [accountName, setAccountName] = useState(()=>{
        const main = accounts.find(acc => acc.id === accountID);
        return main?.name || "";
    });
    const [accountNum, setAccountNum] = useState(() => {
        const main = accounts.find(acc => acc.id === accountID);
        return main?.account_number || "";
    });

    const [logoutLoading, setLogoutLoading] = useState(false);
    const [logoutError, setLogoutError] = useState(null);
    
    const [accountStatus, setAccountStatus] = useState(() => {
        const main = accounts.find(acc => acc.id === accountID);
        return main?.status || "";
    });

    const [openChat, setOpenChat] = useState(() => {
        return sessionStorage.getItem("openChat") === "true";
    })
    const [chatState, setChatState] = useState(() => {
        const stored = sessionStorage.getItem("chatState");
        return stored ? JSON.parse(stored) : null;
    })

    
    useEffect(() => {
        if (logoutLoading) toast.info("Logging out...", { id: "logout" }, )
        if (logoutError) toast.error(logoutError);
    }, [logoutError, logoutLoading]);

    useEffect(() => {
        sessionStorage.setItem("openChat", openChat ? "true" : "false");
    }, [openChat]);

    useEffect(() => {
        if (chatState) {
            sessionStorage.setItem("chatState", JSON.stringify(chatState));
        } else {
            sessionStorage.removeItem("chatState");
        }
    }, [chatState]);


    useEffect(() => {
        if (!user || !role) return;

        const permissions = ROLE_PERMISSIONS[role] || [];

        const updatedUser = {
            ...user,
            role,
            permissions,
        };

        setUser(updatedUser);
        sessionStorage.setItem("user", JSON.stringify(updatedUser));
    }, [role]);

    const logout = async () => {
        setLogoutLoading(true);
        setLogoutError(null);
        try {
            const response = await logoutApi();
            if (response.data.success) {
                console.log(response.data)
                setUser(null);
                setToken("");
                setRole("")
                setAccounts([]);
                setAccountName("")
                setAccountNum("")
                setAccountID("")
                sessionStorage.clear();
                setTimeout(() => navigate('/login', { replace: true }), 0);
            }
        }
        catch (err) {
            setLogoutError(handleAxiosError(err))
        }
        finally {
            setLogoutLoading(false);
        }
    };

    return (
        <User.Provider value={{
            user,
            setUser,
            token,
            setToken,
            role,
            setRole,
            accounts,
            setAccounts,
            accountID,
            setAccountID,
            accountNum,
            setAccountNum,
            accountName,
            setAccountName,
            logout,
            logoutLoading,
            setLogoutLoading,
            logoutError,
            setLogoutError,
            accountStatus,
            setAccountStatus,
            openChat,
            setOpenChat,
            chatState,
            setChatState
        }}>
            {children}
        </User.Provider>
    )
}

export const useUser = () => useContext(User);
