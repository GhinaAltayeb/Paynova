import api from "./Api";

export const getBranches = async () => {
    const res = await api.get("/branches");
    return res.data;
};
