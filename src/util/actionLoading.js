export const setActionLoading = (
    setActionStatus,
    actionName,
    isLoading,
    error = ""
) => {
    setActionStatus((prev) => ({
        ...prev,
        [actionName]: {
            ...prev[actionName],
            loading: isLoading,
            error,
        },
    }));
};
export const finishActionSuccess = (setActionStatus, actionName) => {
    setActionStatus((prev) => ({
        ...prev,
        [actionName]: {
            ...prev[actionName], 
            loading: false,
        },
    }));
};
