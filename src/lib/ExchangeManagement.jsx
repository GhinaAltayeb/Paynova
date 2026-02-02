import api from "./Api";

export const getExchanges = () => api.get(`/get-exchanges`);
