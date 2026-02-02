import { Listbox } from "@headlessui/react";
import { useEffect, useRef, useState } from "react";

export default function Select({ label, name, options, value, onChange, def, children, customeCss, btnClass, position, placement = "bottom" }) {
    const ref = useRef();
    const [width, setWidth] = useState(0);

    useEffect(() => {
        if (ref.current) {
            console.log(ref.current.offsetWidth)
            setWidth(ref.current.offsetWidth);
        }
    }, []);
    return (
        <div className={` custome-select flex items-center gap-3 ${customeCss || ""}`}>
            {label && (
                <label className="block w-max text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                    {label}
                </label>
            )}

            <div ref={ref} className="w-full! relative select">
                <Listbox name={name} value={value} onChange={onChange}>
                    {({ open }) => (
                        <>
                            <Listbox.Button className="select-btn w-full border text-medium! rounded p-2 border-gray-300 dark:border-gray-600 text-left bg-white dark:bg-bg-secondary flex items-center justify-between transition-all duration-200 hover:border-gray-400">
                                <span className="truncate text-gray-900 dark:text-gray-100 capitalize">
                                    {value || def}
                                </span>
                                <svg
                                    className={`w-5 h-5 text-gray-400 flex-shrink-0 ml-2 transition-transform duration-200 ${open ? 'rotate-180' : ''}`}
                                    fill="none"
                                    stroke="currentColor"
                                    viewBox="0 0 24 24"
                                >
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
                                </svg>
                            </Listbox.Button>

                            <Listbox.Options
                                className={`
                                    select-list z-50 mt-1 bg-white dark:bg-bg-secondary border
                                border-gray-300 dark:border-gray-600 rounded-lg shadow-lg max-h-60
                                    overflow-y-auto absolute ${position} z-[10000] 
                                    ${placement === "top" ? "bottom-full mb-1" : "top-full mt-1"}
                                `}
                                style={{ width: width }}
                            >
                                {children || options?.map((option, i) => (
                                    <Listbox.Option
                                        key={i}
                                        value={option.account_number || option}
                                        className={({ active, selected }) =>
                                            `select-option cursor-pointer px-3 py-2 transition-colors duration-150 capitalize ${active || selected
                                                ? "bg-accent-light! text-white"
                                                : "text-gray-900 dark:text-gray-100"
                                            }`
                                        }
                                    >
                                        {option.account_number ? (
                                            <div className="flex items-center gap-2">
                                                <span>{option.account_number} </span>
                                                <span className="text-grey text-small">- {option.name}</span>
                                            </div>
                                        ) : option}
                                    </Listbox.Option>

                                ))}
                            </Listbox.Options>
                        </>
                    )}
                </Listbox>
            </div>
        </div>
    );
}