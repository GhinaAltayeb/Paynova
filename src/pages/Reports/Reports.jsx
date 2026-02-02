"use client";
import React, { useState, useEffect } from "react";
import Alert from 'react-bootstrap/Alert';
import { SwiperSlide } from 'swiper/react';

import { useUser } from "@/UseContext/User";
import ReportsCard from '@/components/components/Cards/ReportsCard'
import SwiperComp from '@/components/components/SwiperComp/SwiperComp';
import LineChartComp from '@/components/components/Charts/LineChartComp';
import PieChartComp from "@/components/components/Charts/PieChartComp";
import DataTable from "@/components/components/DataTable/DataTable";
import { transactionsColumnDefs } from "@/components/components/Columns/transactionColumns";
import { getTransactions } from '../../lib/Transactions'
import { handleAxiosError } from "@/util/handleAxiosError";

import './Reports.css'
function Reports() {
    const { accountID } = useUser()
    const [fetchLoading, setFetchLoading] = useState(false);
    const [fetchError, setFetchError] = useState("");

    // #region Sample data
    const lineData = [
        { name: "Jan", income: 4000, outcome: 2400 },
        { name: "Feb", income: 3000, outcome: 1398 },
        { name: "Mar", income: 2000, outcome: 9800 },
        { name: "Apr", income: 2780, outcome: 3908 },
        { name: "May", income: 1890, outcome: 4800 },
        { name: "Jun", income: 2390, outcome: 3800 },
        { name: "Jul", income: 3490, outcome: 4300 },
    ];

    // pie chart data
    const pieData = [
        { name: 'Group A', value: 400, fill: 'var(--text-secondary)' },
        { name: 'Group B', value: 300, fill: 'var(--accent-primary)' },
        { name: 'Group C', value: 300, fill: 'var(--bg-dark-blue)' },
        { name: 'Group D', value: 200, fill: '#9387ba' },
    ];
    // pie chart color
    const colors = [
        { name: "Bills", color: "text-secondary" },
        { name: "Subscriptions", color: "accent-primary" },
        { name: "Loans", color: "bg-dark-blue" },
        { name: "Rent", color: "purple-color" },
        // { name: "Others", color: "#f89544" },
    ]

    // table data 
    const [rowData, setRowData] = useState([]);

    useEffect(() => {
        fetchTransactions()
    }, [])

    // Get latest transactions
    const fetchTransactions = async (page = 1) => {
        setFetchLoading(true)
        setFetchError("")

        try {
            const response = await getTransactions({
                "account_id": accountID,
                "per_page":5
            })
            if (response.data.success) {
                console.log(response.data.data)
                setRowData(response.data.data.transactions)
            }
        }
        catch (err) {
            setFetchError(handleAxiosError(err))
        }
        finally {
            setFetchLoading(false);
        }
    }

    return (
        <>
            <div className='content grid grid-rows-[auto_1fr_auto] gap-5'>
                <div className='grid grid-cols-1 lg:grid-cols-[70%_calc(30%-20px)] gap-5  items-start'>
                    {/* stats cards */}
                    <div className='order-2 lg:order-1! grid grid-cols-1 min-[400px]:grid-cols-2  lg:grid-cols-4 gap-5 gap-y-3 grow-0'>
                        <ReportsCard title="Total Balance" amount="$2000" image="/public/images/wallet.png" />
                        <ReportsCard title="Monthly Incoming" amount="$5000" image="/public/images/income.png" />
                        <ReportsCard title="Monthly Spending" amount="$3000" image="/public/images/outcome.png" />
                        <ReportsCard title="Transactions" amount="12" image="/public/images/transaction.png" />
                    </div>

                    {/* credit cards */}
                    <div className='order-1 lg:order-2!'>
                        <SwiperComp className="report-swiper" navigation={true} size={1.2} sizeSM={2.2}>
                            {
                                Array.from({ length: 3 }).map((_, i) => (
                                    <SwiperSlide key={i}>
                                        <div className='swiper-card  flex flex-col justify-center row-gap-2 w-full h-full'>
                                            <div>
                                                Visa
                                            </div>
                                            <span className='text-large flex justify-between'><span>****</span> <span>****</span> <span>****</span><span>2546</span> </span>
                                            <div className='flex justify-between'>
                                                <p className='flex flex-col text-small'>Card holder <span>Ghina Altayeb</span></p>
                                                <p className='flex flex-col text-small'>Expires <span>07/12</span></p>
                                            </div>
                                        </div>
                                    </SwiperSlide>
                                ))
                            }
                        </SwiperComp>
                    </div>
                </div>

                {/* charts */}
                <div className="grid grid-cols-1 md:grid-cols-[70%_calc(30%-20px)] gap-5 ">
                    {/* Line chart */}
                    <div className="h-[50vh]">
                        <LineChartComp data={lineData} label1="income" label2="outcome" />
                    </div>

                    {/* Pie chart */}
                    <div className='relative h-[50vh] pb-12'>
                        <PieChartComp data={pieData} />
                        <div className='w-full flex md:flex-wrap justify-center bottom-0 gap-8 md:gap-3 absolute'>
                            {colors.map((item, i) => (
                                <div key={`color-${i}`} className="flex gap-2 items-center">
                                    <div className={`rounded-full size-6`} style={{ backgroundColor: `var(--${item.color})` }}></div>
                                    <span className="text-small text-text-primary">{item.name}</span>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>

                {/* Latest transactions */}
                <div className="w-full">
                    <DataTable
                        title="Latest Transactions"
                        fetchLoading={fetchLoading}
                        fetchError={fetchError}
                        rowData={rowData}

                        columns={transactionsColumnDefs()}
                        allColumns={["type", "amount", "currency", "date", "status"]}
                        visibleColumnsDefault={["type", "amount", "currency", "date", "status"]}
                        hiddenColumnsDefault={[]}
                        enablePagination={false}
                    />
                </div>
            </div>
        </ >
    )
}

export default Reports
