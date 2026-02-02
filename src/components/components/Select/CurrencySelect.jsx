import React from "react";
import Select from "@/components/components/Select/Select";
import { Listbox } from "@headlessui/react";
import { useCurrencies } from "@/hooks/useCurrencies";

export default function CurrencySelect({ value, onChange, label = "Currency", disabled =false}) {
    const  currencies  = useCurrencies()
    return (
        <Select
            label={label}
            value={value}
            def="Select Currency"
            onChange={onChange}
            disabled={disabled}
        >
            {currencies?.map((currency) => (
                <Listbox.Option
                    key={currency.code}
                    value={currency.code}
                    className={({ active }) =>
                        `select-option cursor-pointer px-3 py-2 text-small ${active
                            ? "bg-accent-primary text-white"
                            : "bg-white dark:bg-bg-secondary text-gray-800 dark:text-gray-200"
                        }`
                    }
                >
                    <div className="flex items-center gap-2">
                        <span>{currency.symbol}</span>
                        <span>{currency.code}</span>
                        <span className="text-grey">- {currency.name}</span>
                    </div>
                </Listbox.Option>
            ))}
        </Select>
    );
}
