import axios from "axios";

const BASE_URL = "https://b8737c9afe0f.ngrok-free.app";
const AGENT_URL = "https://brendon-genotypical-addyson.ngrok-free.dev";

const defaultHeaders = {
    "Content-Type": "application/json",
    Accept: "application/json",
    "X-Requested-With": "XMLHttpRequest",
    "ngrok-skip-browser-warning": "true",
    "Access-Control-Allow-Origin": "*"
};

// export const token = axios.create({
//     baseURL: BASE_URL,
//     withCredentials: true,
//     headers: defaultHeaders,
// });

// For your protected API routes
const api = axios.create({
    baseURL: `${BASE_URL}/api`,
    // withCredentials: true,
    headers: defaultHeaders,
})

export const agentApi = axios.create({
    baseURL: `${AGENT_URL}`,
});

export const publicApi = axios.create({
    baseURL: `${BASE_URL}/api`,
    headers: defaultHeaders
});

api.interceptors.request.use(
    (config) => {
        const storedToken = sessionStorage.getItem("token");
        if (storedToken) {
            // config.headers.Authorization = `Bearer ${storedToken}`;
            config.headers.Authorization = `Bearer ${storedToken}`;
        } //75|kTnMrb8DPJ3dIsRCivp5GlKa0HOlpSNvypZh7uOg2536813d
        return config;
    },
    (error) => Promise.reject(error)
);

export default api;
