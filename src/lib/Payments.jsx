import api from "./Api";

export const getPayments = (arg) => {
    const account_id =
        typeof arg === "object" && arg !== null
            ? arg.account_id
            : arg;
    return api.get(`/calendar?account_id=${account_id}`);
};

export const addPayment = (data) => api.post(`/calendar`, data)

export const updatePayment = (data) => api.put(`/calendar`, data);

export const deletePayment = (accountID, paymentID) => api.delete(`/calendar?account_id=${accountID}&calendar_id=${paymentID}`);

