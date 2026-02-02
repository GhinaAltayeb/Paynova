"use client";
import React, { useEffect, useMemo, useRef, useState } from "react";

import { AgGridReact } from "ag-grid-react";
import {
    ModuleRegistry,
    AllCommunityModule,
    themeQuartz,
} from "ag-grid-community";
import "ag-grid-community/styles/ag-theme-quartz.css";
ModuleRegistry.registerModules([AllCommunityModule]);
import ReactCountryFlag from "react-country-flag"

import { MainLink } from "@/components/components/Buttons/ButtonComp";
import { getRates } from "@/lib/Exchange";
import { handleAxiosError } from "@/util/handleAxiosError";

function ExchangeRate() {
    const [loading, setLoading] = useState(false)
    const [error, setError] = useState("")
    const [rates, setRates] = useState([])
    const gridRef = useRef(null);

    useEffect(() => {
        getRatesFun()
    }, [])

    // Get Rates 
    const getRatesFun = async () => {
        setError("")
        setLoading(true)
        try {
            const response = await getRates()
            if (response.data.success) {
                console.log('Rate API Response:', response.data)
                setRates(
                    Object.entries(response.data.data).map(([currency, data]) => ({
                        Country: data.code,
                        Rate: Math.round(data.rate).toLocaleString('en-US') ,
                        Currency: currency
                    }))
                )
            }
        }
        catch (err) {
            setError(handleAxiosError(err))
        }
        finally {
            setLoading(false);
        }
    }

    // get currency code with symbol
    const getCountryName = (code) => {
        const currency = {
            'US': 'USD $', 'EU': 'EUR €', 'TR': 'TRY ₺', 'KW': 'KWD د.ك ',
            'AE': 'AED د.إ', 'SA': 'SAR ﷼ '
        };
        return currency[code] || code;
    };

    // Render flag with currency code
    const CountryFlagRenderer = (params) => {
        return (
            <div className="flex items-center gap-5">
                <ReactCountryFlag
                    countryCode={params.value}
                    svg
                    style={{ width: '60px', height: '60px' }}
                />
                <span className="text-normal">{getCountryName(params.value)}</span>
            </div>
        );
    };

    // Columns Def
    const [colDefs] = useState([
        { field: "Country", cellRenderer: CountryFlagRenderer },
        { field: "Rate", filter: "agNumberColumnFilter", maxWidth: 350 },
        { field: "Currency", filter: "agNumberColumnFilter", maxWidth: 350 },
    ]);
    const defaultColDef = useMemo(
        () => ({
            sortable: true,
            filter: true,
            flex: 1,
            resizable: true,
            suppressHeaderMenuButton: true,
            suppressHeaderContextMenu: true,
        }),
        []
    );

    // Table Theme
    const myTheme = themeQuartz.withParams({
        spacing: 8,
        rowHeight: 60,
        foregroundColor: "var(--text-primary)",
        headerTextColor: "var(--bg-primary)",
        backgroundColor: "var(--bg-primary)",
        headerBackgroundColor: "var(--text-primary)",
        cellTextColor: "var(--text-secondary)",
        fontSize: "var(--font-normal)",
        headerFontSize: "var(--font-normal)",
        rowHoverColor: "var(--bg-grey)"
    });

    const theme = useMemo(() => {
        return myTheme;
    }, []);

    return (
        <>
            <div className='content flex flex-col gap-5'>
                <div>
                    <AgGridReact
                        ref={gridRef}
                        rowData={rates}
                        loading={loading}
                        columnDefs={colDefs}
                        defaultColDef={defaultColDef}
                        theme={theme}
                        domLayout="autoHeight"
                    />
                </div>
                <MainLink details={{ title: "Click To Exchange", classes: "main-btn self-center", path: "/exchange" }} />
            </div>
        </ >
    )
}

export default ExchangeRate