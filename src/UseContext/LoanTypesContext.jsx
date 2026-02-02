import { createContext, useContext, useEffect, useState } from "react";
import { getLoanTypes } from "@/lib/Loans";
import { handleAxiosError } from "@/util/handleAxiosError";
import { useLocation } from "react-router";

const LoanTypesContext = createContext();

export const LoanTypesProvider = ({ children }) => {
    const location = useLocation();
    const loanTypesRoutes = [
        '/loans',
        '/loans-management',
        '/loan-settings',
        '/loan-details',
    ];
    const shouldProvideLoanTypes = loanTypesRoutes.some(route =>
        location.pathname.startsWith(route)
    );

    const [loanTypes, setLoanTypes] = useState([]);
    const [fetchTypesLoading, setFetchTypesLoading] = useState(false);
    const [fetchTypesError, setFetchTypesError] = useState(null);

    const fetchLoanTypes = async () => {
        if (loanTypes.length) return;

        setFetchTypesLoading(true);
        try {
            const res = await getLoanTypes();

            console.log("HH")
            console.log(res.data)
            if (res.data.success) {
                setLoanTypes(res.data.data);
            }
        } catch (err) {
            setFetchTypesError(handleAxiosError(err))
        } finally {
            setFetchTypesLoading(false);
        }
    };

    useEffect(() => {
        if (shouldProvideLoanTypes) {
            fetchLoanTypes();
        }
    }, []);

    if (shouldProvideLoanTypes) {
        return (
            <LoanTypesContext.Provider
                value={{ loanTypes, fetchTypesLoading, fetchTypesError, refresh: fetchLoanTypes }}
            >
                {children}
            </LoanTypesContext.Provider>
        )
    }

    return <>{children}</>;
};

export const useLoanTypes = () => useContext(LoanTypesContext);
