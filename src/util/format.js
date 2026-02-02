// Format salary with commas
export const formatSalary = (salary) => {
    return new Intl.NumberFormat("en-US").format(salary);
};

export const formatDateForBackend = (dateString) => {
    if (!dateString) return '';

    const date = new Date(dateString);
    if (isNaN(date.getTime())) return dateString;
console.log(date.toISOString().split("T")[0]);
    return date.toISOString().split('T')[0];
};

// format date for Month day,year
export const formatDate = (dateString) => {
    if(!dateString) return ''
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
};