import { createContext, useContext, useState } from "react";


const TwoFactorContext = createContext()

export const TwoFactorProvider = ({ children }) => {
    const [twoFactorData, setTwoFactorData] = useState({
        email: '',
        step: 'login', // 'login', '2fa', 'success'
        loading: false,
        countdown: 0,
        resendAvailable: false
    });
    const setStep = (step) => {
        setTwoFactorData(prev => ({ ...prev, step }));
    };

    const setEmail = (email) => {
        setTwoFactorData(prev => ({ ...prev, email }));
    };

    const startCountdown = (minutes = 10) => {
        setTwoFactorData(prev => ({
            ...prev,
            countdown: minutes * 60,
            resendAvailable: false
        }));

        const interval = setInterval(() => {
            setTwoFactorData(prev => {
                if (prev.countdown < 1) {
                    clearInterval(interval);
                    return { ...prev, countdown: 0, resendAvailable: true };
                }
                return { ...prev, countdown: prev.countdown - 1 }
            })
        }, 1000)
    }

    const value = {
        ...twoFactorData,
        setStep,
        setEmail,
        startCountdown
    };

    return (
        <TwoFactorContext.Provider value={value}>
            {children}
        </TwoFactorContext.Provider>
    )
}
export const useTwoFactor = () => {
    const context = useContext(TwoFactorContext);
    if (!context){
        throw new Error('useTwoFactor must be used within a TwoFactorProvider');
    }
    return context;
};