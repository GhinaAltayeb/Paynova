import api from "./Api";

export const newChat = () => api.post("/agent/state")
export const updateState = (data) => api.put("/agent/state/update",data)
