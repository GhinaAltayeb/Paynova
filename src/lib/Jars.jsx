import api from './Api'

export const getJars = (arg) => {
    const account_id =
        typeof arg === "object" && arg !== null
            ? arg.account_id
            : arg;
    return api.get(`/jar?account_id=${account_id}`);
}

export const addJar = (data) => api.post(`/jar/create`,data)
export const editJar = (data) => api.put(`/jar/edit`,data)
export const deleteJar = (data) => api.delete(`/jar/delete`,{data})
export const emptyJar = (data) => api.post(`/jar/empty-jar`,data)
export const depositToJar = (data) => api.post(`/jar/internal-transaction`,data)

