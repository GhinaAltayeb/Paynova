import api from "./Api";

export const getLoans = (arg) => {
    const account_id =
        typeof arg === "object" && arg !== null
            ? arg.account_id
            : arg;
    return api.get(`/loan/user-get?account_id=${account_id}`);
};

export const getLoanTypes = () => api.get(`/loan/settings`)

export const applyLoan = (data) => api.post(`/loan/apply`,data)

export const repayForLoan = (data) => api.post(`/loan/repay`,data)

