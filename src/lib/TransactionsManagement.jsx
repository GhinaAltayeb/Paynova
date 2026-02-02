import api from "./Api";


export const getAllTransactions = (data) =>
    api.post(`/transaction/all`, data);

export const getAllCashTransactions = (data) =>
    api.post(`/cash-transaction/all`, data);

export const getTransactionsModelDecision = (data) =>
    api.post(`/decision`, data);

export const externalTransactionEmp = (data) =>
    api.post(`/external-transaction/employee`, data);

export const editDecision = (decision_id, final_decision) =>
    api.put(`/decision?decision_id=${decision_id}&final_decision=${final_decision}`,);



