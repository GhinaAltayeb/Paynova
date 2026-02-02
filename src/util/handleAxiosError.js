// export function handleAxiosError(err, setError, ...errorArgs) {
export function handleAxiosError(err) {
    let errorMessage = "An unexpected error occurred. Please try again.";
    
    if (err.response) {
        console.log("Backend error:", err.response.data?.message);
        errorMessage = err.response.data?.message || errorMessage;
    } else if (err.request) {
        console.log("No response from server. Check connection or CORS.");
        errorMessage = "No response from server. Check connection or CORS.";
    } else {
        console.log("Error:", err.message);
        errorMessage = err.message;
    }
    // setError(...errorArgs,errorMessage)
    return errorMessage
}
