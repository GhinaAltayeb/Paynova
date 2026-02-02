export const handleChange = (eventOrValue, fieldName, state, setState) => {
    if (typeof eventOrValue === "object" && eventOrValue.target) {
        const { name, value } = eventOrValue.target;
        
        if (typeof state === "object" && state !== null) {
            setState({ ...state, [name]: value });
        } else {
            setState(value);
        }
    } else {
        if (typeof state === "object" && state !== null) {
            setState({ ...state, [fieldName]: eventOrValue });
        } else {
            setState(eventOrValue);
        }
    }
};