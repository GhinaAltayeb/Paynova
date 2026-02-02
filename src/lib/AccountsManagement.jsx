import api from "./Api";

export const getAllAccounts = (page, per_page, data) => api.post(`/accounts/all?page=${page}&per_page=${per_page}`, data);
export const createAccount = (data) => api.post(`/account`, data);

export const closeAccount = (accountID) => api.post(`/account/close?account_id=${accountID}`);
export const activateAccount = (accountID) => api.post(`/account/activate?account_id=${accountID}`);

export const getUserAccounts = (userID) => api.get(`/accounts?user_id=${userID}`);
export const editAccount = (data) => api.put(`/account`,data);

export const deposit = (data) => api.post(`/deposit`, data);
export const withdraw = (data) => api.post(`/withdraw`, data);

