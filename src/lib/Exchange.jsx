import api from "./Api";

export const getRates = () => api.get(`/get-rates`);

export const getRate = (data) => api.post(`/get-rate`,data);

export const exchange = (data) => api.post(`/exchange`,data);

