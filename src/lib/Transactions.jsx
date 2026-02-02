import api, { agentApi } from "./Api";

export const getTransactions = (data) => api.post(`/transaction`, data);
export const getCashTransactions = (data) =>
    api.post(`/cash-transaction`, data);

export const externalTransaction = (data) => api.post("/external-transaction", data);

export const getCategories = () => api.get("/category");

export const getPaymentsReport = (params) => api.get(`/payments-reports?${params}`);

export const withdrawUSDT = (params) => api.post(`/usdt/create`, params);
export const createPaymentUSDT = (params) => agentApi.post(`/create-payment`, params);
export const insertTrackId = (params) => api.put(`/usdt/insertTrackId`, params);





