import api from "./Api";

export const getAllUsers = (page,per_page ,data) => api.post(`/users?page=${page}&per_page=${per_page}` ,data);
export const register = (data) => api.post("/signup", data);

export const getUserDetails = (userID) => api.get(`/user?user_id=${userID}`);
export const getUserAccounts = (userID) => api.get(`/accounts?user_id=${userID}`);

export const editUser = (userID, data) => api.put(`/user?user_id=${userID}`,data);
export const deleteUser = (userID) => api.delete(`/user/delete?user_id=${userID}`);
export const resetPassword = (data) => api.post(`/reset-password`,data);
