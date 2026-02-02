import api from "./Api";

export const getAccount = (arg) => {
    const account_id =
        typeof arg === "object" && arg !== null
            ? arg.account_id
            : arg;
    return api.get(`/account?account_id=${account_id}`);
};

export const freezeAccount = (arg) => {
    const account_id =
        typeof arg === "object" && arg !== null
            ? arg.account_id
            : arg;

    return api.post(`/account/freez?account_id=${account_id}`);
};
