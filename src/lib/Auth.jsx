import api, { publicApi } from "./Api";

export const login = (credentials) => publicApi.post("/login",credentials);
export const resendCode = (email) => publicApi.post(`/resend-otp?email=${email}`);
export const verifyCode = (email,code) => publicApi.post(`/verify-otp?email=${email}&otp=${code}`);

export const logout = () => api.post("/logout");
export const getUser = () => api.get("/user");
