import React, { useEffect, useState } from "react";

import { Calendar, dateFnsLocalizer } from "react-big-calendar";
import { format, parse, startOfWeek, getDay } from "date-fns";
import enUS from "date-fns/locale/en-US";
import "react-big-calendar/lib/css/react-big-calendar.css";

import { AiOutlineEdit } from "react-icons/ai";
import { MdDeleteOutline } from "react-icons/md";
import { IoMdClose } from "react-icons/io";
import { IoWarningOutline } from "react-icons/io5";

import "./Payments.css";
import FormDialog from "@/components/Modals/FormDialog";
import Select from "@/components/components/Select/Select";

import {
    addPayment,
    deletePayment,
    getPayments,
    updatePayment,
} from "@/lib/Payments";

import { useUser } from "@/UseContext/User";
import { getCurrencySymbol, useCurrencies } from "@/hooks/useCurrencies";
import { Listbox } from "@headlessui/react";
import { Alert } from "react-bootstrap";
import Modals from "@/components/Modals/Modals";
import { handleAxiosError } from "@/util/handleAxiosError";
import CurrencySelect from "@/components/components/Select/CurrencySelect";
import { formatDateForBackend } from "@/util/format";

export default function Payments() {
    const [fetchLoading, setFetchLoading] = useState(false);
    const [fetchError, setFetchError] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const { accountID } = useUser();

    /** Calendar Localizer **/
    const locales = { "en-US": enUS };
    const localizer = dateFnsLocalizer({
        format,
        parse,
        startOfWeek: () => startOfWeek(new Date(), { weekStartsOn: 0 }),
        getDay,
        locales,
    });

    /** All Calendar Events **/
    const [events, setEvents] = useState([]);

    /** Form Data **/
    const [formData, setFormData] = useState({
        id: "",
        title: "",
        type: "",
        amount: "",
        currency: "",
        repeat: "None",
        start: new Date(),
        end: new Date(),
    });

    /** Popover **/
    const [selectedEvent, setSelectedEvent] = useState(null);
    const [popoverOpen, setPopoverOpen] = useState(false);
    const [anchorPos, setAnchorPos] = useState({ top: 0, left: 0 });

    /** Modals **/
    const [isEdit, setIsEdit] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [open, setOpen] = useState(false);

    /** Dropdown Options **/
    const types = ["Rent", "Loan", "Subscription", "Bill", "Other"];
    const repeatOptions = ["None", "Daily", "Weekly", "Monthly", "Yearly"];

    /** Colors **/
    const colors = [
        { name: "Bill", color: "#FE0909" },
        { name: "Subscription", color: "#ecc60d" },
        { name: "Loan", color: "#1C5A07" },
        { name: "Rent", color: "#6992F0" },
        { name: "Other", color: "#f89544" },
    ];

    /** Prepare data before send **/
    const prepareDataForBackend = (data) => ({
        ...data,
        start: formatDateForBackend(data.start),
        end: formatDateForBackend(data.end),
        amount: Number(data.amount),
        account_id: accountID,
        calendar_id:data.id
    });

    const getRepeatCount = (repeat) => {
        switch (repeat) {
            case "Daily": return 14;
            case "Weekly": return 8;
            case "Monthly": return 6;
            case "Yearly": return 3;
            default: return 0;
        }
    };

    /** Generate Recurring Events **/
    const generateRecurringEvents = (baseEvent, repeatCount) => {
        if (!baseEvent.repeat || baseEvent.repeat === "None") {
            return [
                {
                    ...baseEvent,
                    start: new Date(baseEvent.start),
                    end: new Date(baseEvent.end),
                },
            ];
        }

        const results = [];
        const baseStart = new Date(baseEvent.start);
        const baseEnd = new Date(baseEvent.end);
        const duration = baseEnd - baseStart;

        for (let i = 0; i <= repeatCount; i++) {
            const nextStart = new Date(baseStart);
            const nextEnd = new Date(baseEnd);

            if (baseEvent.repeat === "Daily") nextStart.setDate(baseStart.getDate() + i);
            if (baseEvent.repeat === "Weekly") nextStart.setDate(baseStart.getDate() + i * 7);
            if (baseEvent.repeat === "Monthly") nextStart.setMonth(baseStart.getMonth() + i);
            if (baseEvent.repeat === "Yearly") nextStart.setFullYear(baseStart.getFullYear() + i);

            nextEnd.setTime(nextStart.getTime() + duration);

            results.push({
                ...baseEvent,
                subId: i,
                start: nextStart,
                end: nextEnd,
            });
        }

        return results;
    };

    /** Fetch Payments **/
    const getPaymentsFun = async () => {
        setFetchLoading(true);
        setFetchError("");

        try {
            const response = await getPayments(accountID);

            if (response.data.success) {
                console.log(response.data.data)
                const payments = response.data.data;
                let allEvents = [];

                payments.forEach((p) => {
                    const base = {
                        id: p.id,
                        title: p.title,
                        start: p.start,
                        end: p.end,
                        amount: p.amount,
                        currency: p.currency,
                        type: p.type,
                        repeat: p.repeat,
                    };

                    const repeated = generateRecurringEvents(base, getRepeatCount(p.repeat));
                    allEvents.push(...repeated);
                });

                setEvents(allEvents);
            }
        } catch (err) {
            setFetchError(handleAxiosError(err))
        } finally {
            setFetchLoading(false);
        }
    };

    useEffect(() => {
        getPaymentsFun();
    }, []);

    /** Slot Click → Add **/
    const handleSelectSlot = ({ start, end }) => {
        setFormData({
            id: "",
            title: "",
            type: "",
            amount: "",
            currency: "",
            repeat: "None",
            start,
            end,
        });

        setIsEdit(false);
        setShowModal(true);
    };

    /** Event Click → Popover **/
    const handleSelectEvent = (event, e) => {
        console.log(event)
        setAnchorPos({
            top: e.clientY + window.scrollY - 100,
            left: e.clientX - 400,
        });
        setSelectedEvent(event);
        setPopoverOpen(true);
        setFormData(event);
    };

    /** Add Payment **/
    const handleAddEvent = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const backendData = prepareDataForBackend(formData);
            const response = await addPayment(backendData);

            if (response.data.success) {
                const newPayment = response.data.data;

                const baseEvent = {
                    id: newPayment.id,
                    title: newPayment.title,
                    start: newPayment.start,
                    end: newPayment.end,
                    amount: newPayment.amount,
                    currency: newPayment.currency,
                    type: newPayment.type,
                    repeat: newPayment.repeat,
                };

                const repeated = generateRecurringEvents(baseEvent, getRepeatCount(newPayment.repeat));


                setEvents((prev) => [...prev, ...repeated]);
                setShowModal(false);
            }
        } catch (err) {
            setError(handleAxiosError(err))
        } finally {
            setLoading(false);
        }
    };

    /** Edit Payment **/
    const handleEdit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError("");

        try {
            const backendData = prepareDataForBackend(formData);
            const response = await updatePayment(backendData);

            if (response.data.success) {
                const baseID = Number(formData.id);

                const updated = response.data.data;

                const baseEvent = {
                    id: updated.id,
                    title: updated.title,
                    start: updated.start,
                    end: updated.end,
                    amount: updated.amount,
                    currency: updated.currency,
                    type: updated.type,
                    repeat: updated.repeat,
                };

                const repeated = generateRecurringEvents(baseEvent, getRepeatCount(updated.repeat));

                // remove old copies
                setEvents(prev => prev.filter(ev => ev.id !== baseID));

                // add new
                setEvents((prev) => [...prev, ...repeated]);

                setShowModal(false);
                setPopoverOpen(false);
            }
        } catch (err) {
            setError(handleAxiosError(err))
        } finally {
            setLoading(false);
        }
    };

    /** Delete Payment **/
    const handleDelete = async () => {
        setLoading(true);
        setError("");

        try {
            const response = await deletePayment(accountID,selectedEvent.id,);

            if (response.data.success) {
                setEvents((prev) =>
                    prev.filter(ev => ev.id !== selectedEvent.id)
                );

                setOpen(false);
                setPopoverOpen(false);
            }
        }
        catch (err) {
            setError(handleAxiosError(err))
        } finally {
            setLoading(false);
        }
    };

    return (
        <>
            {fetchLoading ? (
                <div className='flex justify-center size-full'>
                    <span className="loader">Load&nbsp;ng</span>
                </div>
            ) : fetchError ? (
                <Alert className='mb-10! text-small' key="danger" variant="danger">
                    {fetchError}
                </Alert>
            ) : (
                <>
                    < div className="payment main-card flex flex-col gap-4 relative">
                        <h3 className="main-title">Calendar & Due Payments</h3>

                        {/* Color filter */}
                        <div className="flex flex-wrap color-filter gap-5 gap-y-2!">
                            {colors.map((item, i) => (
                                <div key={i} className="flex gap-2 items-center">
                                    <div
                                        className="rounded-full size-6"
                                        style={{ backgroundColor: item.color }}
                                    ></div>
                                    <span>{item.name}</span>
                                </div>
                            ))}
                        </div>

                        {/* Calendar */}
                        <Calendar
                            localizer={localizer}
                            events={events}
                            views={["month", "week", "day", "agenda"]}
                            defaultView="month"
                            startAccessor="start"
                            endAccessor="end"
                            selectable
                            onSelectSlot={handleSelectSlot}
                            onSelectEvent={handleSelectEvent}
                            style={{ height: 550 }}
                            eventPropGetter={(event) => ({
                                style: {
                                    backgroundColor:
                                        event.type === "Rent"
                                            ? "#6992F0"
                                            : event.type === "Loan"
                                                ? "#1C5A07"
                                                : event.type === "Subscription"
                                                    ? "#ecc60d"
                                                    : event.type === "Bill"
                                                        ? "#FE0909"
                                                        : "#ccc",
                                    borderRadius: "6px",
                                    color: "white",
                                    fontSize: "var(--font-medium)"
                                },
                            })}
                        />

                        {/* Popover */}
                        {popoverOpen && selectedEvent && (
                            <div
                                className="popover fixed z-50 bg-white dark:bg-bg-secondary border border-gray-200 rounded-xl shadow-xl w-87 transition-all"
                                style={{
                                    top: anchorPos.top - 80,
                                    left: anchorPos.left - 120,
                                }}
                            >
                                <div className="flex justify-between bg-bg-grey p-3">
                                    <h4 className="font-semibold text-text-primary! mb-1">{selectedEvent.title}</h4>

                                    <div className="flex justify-end gap-2">
                                        <button
                                            onClick={() => {
                                                setIsEdit(true);
                                                setShowModal(true);
                                                setFormData(selectedEvent)
                                            }}
                                            className="text-accent-primary hover:underline"
                                        >
                                            <AiOutlineEdit />
                                        </button>

                                        <button onClick={() => {
                                            setError("")
                                            setOpen(true)
                                        }} className="text-danger hover:underline">
                                            <MdDeleteOutline />
                                        </button>

                                        <button
                                            onClick={() => setPopoverOpen(false)}
                                            className="text-gray-500 font-medium hover:underline"
                                        >
                                            <IoMdClose />
                                        </button>
                                    </div>
                                </div>

                                <div className="px-3 pt-2 pb-3">
                                    <p className="text-small text-grey mb-0">
                                        Amount: {selectedEvent.amount}{" "}
                                        {getCurrencySymbol(selectedEvent.currency)}
                                    </p>
                                    <p className="text-small text-gray-500 mb-0 capitalize" >
                                        Type: {selectedEvent.type}
                                    </p>
                                </div>
                            </div>
                        )}
                    </div >

                    {/* Add / Edit Modal */}
                    {
                        showModal && (
                            <FormDialog
                                open={showModal}
                                onClose={() => {
                                    setShowModal(false)
                                    setError("")
                                }}
                                title={isEdit ? "Edit Payment" : "Add Payment"}
                            >
                                <form
                                    onSubmit={isEdit ? handleEdit : handleAddEvent}
                                    className="flex flex-col row-gap-4 modal-form"
                                >
                                    {error && <Alert className='mb-10! text-small' key="danger" variant="danger">
                                        {error}
                                    </Alert>
                                    }

                                    <div className="flex items-center gap-3">
                                        <label className="block mb-1" >Title</label>
                                        <input
                                            type="text"
                                            className="w-full border rounded p-2"
                                            required
                                            value={formData.title}
                                            onChange={(e) =>
                                                setFormData({ ...formData, title: e.target.value })
                                            }
                                        />
                                    </div>

                                    <Select
                                        label="Type"
                                        options={types}
                                        value={formData.type}
                                        def="Select Type"
                                        onChange={(val) => setFormData({ ...formData, type: val })}
                                    />

                                    <div className="flex items-center gap-3">
                                        <label className="block mb-1">Amount</label>
                                        <input
                                            type="number"
                                            className="w-full border rounded p-2"
                                            value={formData.amount}
                                            onChange={(e) =>
                                                setFormData({ ...formData, amount: e.target.value })
                                            }
                                        />
                                    </div>

                                    <CurrencySelect
                                        value={formData.currency}
                                        onChange={(val) => setFormData({ ...formData, currency: val })}
                                    />


                                    <Select
                                        label="Repeat"
                                        options={repeatOptions}
                                        value={formData.repeat}
                                        def="Select Repeat"
                                        onChange={(val) => setFormData({ ...formData, repeat: val })}
                                    />

                                    <div className="flex justify-between mt-4">
                                        <div className="flex gap-2 ml-auto">
                                            <button type="button" onClick={() => setShowModal(false)} className="cancel-btn">
                                                Cancel
                                            </button>

                                            <button type="submit" disabled={loading} className="confirm-btn">
                                                {loading
                                                    ? isEdit
                                                        ? "Saving…"
                                                        : "Adding…"
                                                    : isEdit
                                                        ? "Save Changes"
                                                        : "Add Payment"}
                                            </button>
                                        </div>
                                    </div>
                                </form>
                            </FormDialog>
                        )
                    }

                    {/* Delete Modal */}
                    <Modals
                        open={open}
                        icon={<IoWarningOutline className='stroke-(--bg-danger) fill-(--bg-danger)' />}
                        title="Delete Payment"
                        content="Are you sure you want to delete this payment?"
                        onClose={() => {
                            setOpen(false)
                            setError("")
                        }}
                        onConfirm={handleDelete}
                        cancelText="Cancel"
                        confirmText={loading ? "Deleting…" : "Delete"}
                        classname="bg-bg-danger! text-white"
                        modalError={error}
                    />
                </>
            )}
        </>
    )
}
