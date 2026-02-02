import { MainBtn } from '@/components/components/Buttons/ButtonComp'
import DataTable from '@/components/components/DataTable/DataTable'
import Select from '@/components/components/Select/Select'
import { Listbox } from "@headlessui/react";
import FormDialog from '@/components/Modals/FormDialog'
import Modals from '@/components/Modals/Modals'
import { getLoanTypes } from '@/lib/Loans'
import { addSetting, deleteSetting } from '@/lib/LoansManagement'
import { handleAxiosError } from '@/util/handleAxiosError'
import { handleChange } from '@/util/handleInputChange'
import { set } from 'date-fns'
import React, { useEffect, useState } from 'react'
import { Alert } from 'react-bootstrap'
import { FaPlus } from 'react-icons/fa6'
import { IoWarningOutline } from 'react-icons/io5';
import { Label } from "@/components/ui/label"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Toaster } from 'sonner'
import { formatDate } from '@/util/format';
import { useLoanTypes } from '@/UseContext/LoanTypesContext';

function LoanSettings() {
    const [open, setOpen] = useState(false)
    const [newSetting, setNewSetting] = useState({
        loan_type: "",
        interest_value: "",
        late_fee_percentage: ""
    })
    const [isNewType, setIsNewType] = useState(false);


    const [deleteModal, setDeleteModal] = useState(false)
    const [settingType, setSettingType] = useState("")
    const [error, setError] = useState(false)
    const [loading, setLoading] = useState(false)
    const [fetchLoading, setFetchLoading] = useState(false);
    const [fetchError, setFetchError] = useState("");

    const { loanTypes, fetchTypesError, fetchTypesLoading } = useLoanTypes();
    const [rowData, setRowData] = useState(loanTypes || [])
    const [colDefs] = useState([
        { field: "id", headerName: "ID", minWidth: 50, hide: true, colId: "id" },
        { field: "loan_type", headerName: "Loan Type", minWidth: 50, colId: "loan_type" },
        { field: "interest_value", headerName: "Interest Value", minWidth: 50, colId: "interest_value", filter: "agNumberColumnFilter" },
        {
            field: "late_fee_percentage", headerName: "Late Fee Percentage", filter: "agNumberColumnFilter",
            minWidth: 180, colId: "late_fee_percentage", cellStyle: { color: 'var(--accent-primary)', fontWeight: "500" }
        },
        {
            field: "updated_at", headerName: "Updated At",
            minWidth: 220, colId: "updated_at",
            cellRenderer: (params) => (
                formatDate(params.data.updated_at)
            )
        },

        {
            field: "is_active", headerName: "Status", minWidth: 120, colId: "is_active",
            cellRenderer: (params) => (
                <div className="flex items-center justify-center w-full h-full" >
                    <span
                        className={`py-1.5 px-4 rounded-full ${params.data.is_active ?
                            'bg-[#B5F3C0] text-green' : 'bg-[#eebab3] text-danger'
                            }`}
                        style={{ lineHeight: "normal" }} // prevents row height increase

                    >
                        {params.data.is_active ? 'Active' : 'Not Active'}
                    </span>
                </div>
            ),
        },
        {
            headerName: "Actions",
            maxWidth: 120,            // In your AG Grid cellRenderer
            cellRenderer: (params) => (
                <div className="flex gap-2">
                    {/* Freeze/Activate Button - Show for active/frozen accounts */}
                    <button
                        onClick={() => {
                            setSettingType(params.data.loan_type)
                            setDeleteModal(true)
                        }}
                        className={`font-semibold px-3 py-1 rounded text-normal text-danger`}
                    >
                        Delete
                    </button>
                </div>
            )
        },
    ]);


    useEffect(() => {
        // getLoanTypesFun()
        if (loanTypes) {
            setRowData(loanTypes)
        }
    }, [loanTypes])

    const getLoanTypesFun = async () => {
        setFetchLoading(true)
        setFetchError("")
        try {
            const response = await getLoanTypes()
            if (response.data.success) {
                console.log(response.data)
                setRowData(response.data.data)
            }
        }
        catch (err) {
            setFetchError(handleAxiosError(err))
        }
        finally {
            setFetchLoading(false)
        }
    }

    const addSettingFun = async (e) => {
        e.preventDefault()
        setError("")
        setLoading(true)
        try {
            const response = await addSetting(newSetting)
            console.log(response.data)
            if (response.data.success) {
                setOpen(false)
                setRowData((prev) =>
                    prev.map((loan) =>
                        loan.loan_type === response.data.data.loan_type
                            ? { ...loan, interest_value: response.data.data.interest_value, late_fee_percentage: response.data.data.late_fee_percentage }
                            : loan
                    )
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

    const deleteSettingFun = async () => {
        setError("")
        setLoading(true)
        try {
            const response = await deleteSetting(settingType)
            console.log(response.data)
            console.log(response.data.data["new_setting "])
            if (response.data.success) {
                setDeleteModal(false)
                setRowData((prev) =>
                    prev.map((loan) =>
                        loan.loan_type === response.data.data["new_setting "].loan_type
                            ? { ...loan, interest_value: response.data.data["new_setting "].interest_value, late_fee_percentage: response.data.data["new_setting "].late_fee_percentage }
                            : loan
                    )
                )
                // getLoanTypesFun()
            }
        }
        catch (err) {
            setError(handleAxiosError(err))
        }
        finally {
            setLoading(false);
        }
    }

    const onCloseFun = () => {
        setNewSetting({
            national_number: "",
            name: "",
            account_type: "",
        })
    }

    return (
        < >
            <Toaster richColors position="top-right" />
            <div className="content flex flex-col gap-4">
                <MainBtn
                    details={{
                        title: 'Add Setting',
                        icon: <FaPlus />,
                        classes: "main-btn self-start",
                        onclick: () => setOpen(true)
                    }}
                />

                <DataTable
                    fetchData={getLoanTypesFun}
                    fetchLoading={fetchLoading || fetchTypesLoading}
                    fetchError={fetchError}
                    rowData={rowData}

                    columns={colDefs}
                    allColumns={["loan_type", "interest_value", "late_fee_percentage", "is_active", "updated_at"]}
                    visibleColumnsDefault={["loan_type", "interest_value", "late_fee_percentage", "is_active"]}
                    hiddenColumnsDefault={["updated_at"]}

                    enablePagination={false}
                />

                <FormDialog
                    open={open}
                    onClose={() => {
                        setOpen(false)
                        onCloseFun()
                    }}
                    title="Add Settings"
                >
                    <form
                        onSubmit={addSettingFun}
                        className="flex flex-col gap-4 p-2 modal-form"
                    >
                        {error && <Alert className='mb-10! text-small' key="danger" variant="danger">
                            {error}
                        </Alert>
                        }

                        <div className="flex flex-col gap-2">
                            {/* <label className="block font-medium">Loan Type</label> */}
                            <RadioGroup
                                value={isNewType ? "option-two" : "option-one"}
                                onValueChange={(value) => setIsNewType(value === "option-two")}
                                className="flex gap-3 mb-3"
                            >
                                <div className="w-full! flex items-center gap-3 mb-3">
                                    <RadioGroupItem value="option-one" id="option-one" />
                                    <Label htmlFor="option-one" className="w-max!">Select Existing Type</Label>
                                </div>
                                <div className="w-full! flex items-center gap-3 mb-3">
                                    <RadioGroupItem value="option-two" id="option-two" />
                                    <Label htmlFor="option-two" className="w-max!">Create New Type</Label>
                                </div>
                            </RadioGroup>
                            {/* Radio buttons to choose option */}
                            {/* <div className="flex gap-3 mb-3">
                            <label className="w-full! flex! items-center ">
                                <input
                                    type="radio"
                                    name="typeOption"
                                    checked={!isNewType}
                                    onChange={() => setIsNewType(false)}
                                    className="mr-3!"
                                />
                                Select Existing Type
                            </label>
                            <label className="w-full! flex! items-center ">
                                <input
                                    type="radio"
                                    name="typeOption"
                                    checked={isNewType}
                                    onChange={() => setIsNewType(true)}
                                    className="mr-3!"
                                />
                                Create New Type
                            </label>
                        </div> */}

                            {/* Conditional Fields */}
                            {!isNewType ? (
                                <Select
                                    label="Loan Type"
                                    value={newSetting.loan_type}
                                    def="Select Type"
                                    onChange={(val) => handleChange(val, "loan_type", newSetting, setNewSetting)}
                                >
                                    {loanTypes?.map((type) => (
                                        <Listbox.Option
                                            key={type.loan_type}
                                            value={type.loan_type}
                                            className={({ active }) =>
                                                `select-option cursor-pointer px-3 py-2 text-small ${active
                                                    ? "bg-accent-primary text-white"
                                                    : "bg-white dark:bg-bg-secondary text-gray-800 dark:text-gray-200"
                                                }`
                                            }
                                        >
                                            <div className="flex items-center gap-2">
                                                <span>{type.loan_type}</span>
                                            </div>
                                        </Listbox.Option>
                                    ))}
                                </Select>
                            ) : (
                                <div className="flex items-center gap-3">
                                    <label className="block mb-1">Loan Type</label>
                                    <input
                                        type="text"
                                        name="loan_type"
                                        placeholder="Enter new loan type (e.g., 'Business')"
                                        value={newSetting.loan_type}
                                        onChange={(e) => handleChange(e, "loan_type", newSetting, setNewSetting)}
                                        required={isNewType}
                                        className="w-full border rounded p-2"
                                    />
                                </div>
                            )}
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Interest Value</label>
                            <input
                                type="number"
                                name="interest_value"
                                placeholder='ex: 0.05'
                                value={newSetting.interest_value}
                                onChange={(e) => handleChange(e, "interest_value", newSetting, setNewSetting)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Late Fee Percentage</label>
                            <input
                                type="number"
                                name="late_fee_percentage"
                                placeholder='ex: 0.02'
                                value={newSetting.late_fee_percentage}
                                onChange={(e) => handleChange(e, "late_fee_percentage", newSetting, setNewSetting)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <div className="flex justify-between mt-4">
                            <button
                                type="button"
                                onClick={() => {
                                    setOpen(false)
                                    onCloseFun()
                                }}
                                className="cancel-btn"
                            >
                                Cancel
                            </button>

                            <button type="submit" className="confirm-btn" disabled={loading}>
                                {loading ? "Adding..." : "Add"}
                            </button>
                        </div>
                    </form>

                </FormDialog>


                {/* Delete Modal */}
                {deleteModal && (
                    <Modals
                        open={deleteModal}
                        icon={<IoWarningOutline className='stroke-(--bg-danger) fill-(--bg-danger)' />}
                        title={'Delete Setting'}
                        content={'Deleting this Setting will make it premenantly deleted'}
                        onClose={() => {
                            setDeleteModal(false);
                            setError("")
                        }}
                        onConfirm={() => deleteSettingFun()}
                        cancelText="Cancel"
                        confirmText={
                            loading ? ("Deleting...") : ("Delete Setting")
                        }
                        classname={"bg-bg-danger! text-white"}
                        loading={loading}
                        modalError={error}
                    />
                )}
            </div>
        </ >
    )
}

export default LoanSettings