import { useMemo } from "react";

const curr =[
        { code: 'USD', name: 'US Dollar', symbol: '$', country: 'US' },
        { code: 'EUR', name: 'Euro', symbol: '€', country: 'EU' },
        { code: 'TRY', name: 'Turkish Lira', symbol: '₺', country: 'TR' },
        { code: 'SAR', name: 'Saudi Riyal', symbol: '﷼', country: 'SA' },
        { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'د.ك', country: 'KW' },
        { code: 'AED', name: 'UAE Dirham', symbol: 'د.إ', country: 'AE' },
        { code: 'SYP', name: 'Syrian Pound', symbol: '£S', country: 'SY' }
    ]
    
export const useCurrencies = () => {
    return useMemo(() => curr, []);
};

export const getCurrencyByValue = (value) => {
    return curr.find((currency) => currency.code === value);
};

export const getCurrencySymbol = (value) => {
    const currency = getCurrencyByValue(value);
    return currency ? currency.symbol : "$";
};