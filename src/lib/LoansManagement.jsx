import api from "./Api";

export const getAllLoans = (page, per_page, data) =>
    api.post(`/loan/get?page=${page}&per_page=${per_page}`, data)

export const getApprovedLoans = () => api.get(`/loan/get-approved`)

export const getRejectedLoans = () => api.get(`/loan/get-rejected`)

export const getLoanByID = (loanID) => api.get(`/loan/repayments?loan_id=${loanID}`)

export const getRepaymentsLoan = (data) => api.post(`/loan/repayments`, data)

export const repayLoan = (data) => api.post(`/loan/repayments`, data)

export const activateLoan = (loanID) => api.post(`/loan/activate?loan_id=${loanID}`)

export const rejectLoan = (loanID) => api.post(`/loan/reject?loan_id=${loanID}`)

export const approveLoan = (loanID) => api.post(`/loan/approve?loan_id=${loanID}`)

export const addSetting = (data) => api.post(`/loan/setting`, data);

export const deleteSetting = (loanType) => api.delete(`/loan/setting?loan_type=${loanType}`);

