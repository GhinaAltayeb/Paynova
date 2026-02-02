import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useNavigate } from "react-router";

import { useUser } from "@/UseContext/User";
import { getAllUsers, register } from "@/lib/UsersManagement";
import { MainBtn } from "@/components/components/Buttons/ButtonComp";

import { Toaster } from "sonner";
import { toast } from "sonner";

import "sonner";
import { FaPlus } from "react-icons/fa6";
import FormDialog from "@/components/Modals/FormDialog";
import Select from "@/components/components/Select/Select";
import { Alert } from "react-bootstrap";
import { handleChange } from "@/util/handleInputChange";
import { handleAxiosError } from "@/util/handleAxiosError";
import DataTable from "@/components/components/DataTable/DataTable";
import { FaUsers, FaUserCheck, FaUserPlus } from "react-icons/fa";
import { MdOutlineCake } from "react-icons/md";
import DashReportCard from "@/components/components/Cards/DashReportCard";
import NavLinkComp from "@/components/Layout/NavLinkComp";
import Map from "@/components/Features/Map/Map";
import { formatDateForBackend } from "@/util/format";
import debounce from "lodash/debounce";
import { can } from "@/routes/ProtectedRoute";
import { PERMISSIONS } from "@/util/permissions";

function AllUsers() {
    const navigate = useNavigate();
    const { user } = useUser()
    const canCreateUser = can(user, PERMISSIONS.CREATE_USER);

    const genderOptions = ['male', 'female'];
    const civilStatusOptions = ['single', 'married', 'divorced', 'widowed']; // Added more options
    const nationalityOptions = ['Syria', 'Jordan', 'Lebanon', 'Egypt', 'Saudi Arabia']; // Fixed typ

    const [open, setOpen] = useState(false)
    const [newUser, setNewUser] = useState({
        "first_name": "",
        "middle_name": "",
        "last_name": "",
        "email": "",
        "password": "",
        "national_number": "",
        "phone_number": "",
        "salary": "",
        "gender": "",
        "birthdate": "",
        "work_position": "",
        "employer_name": "",
        "employment_years": "",
        "address": "",
        "civil_status": "",
        "number_of_children": "",
        "nationality": "",
        "home_ownership_map": "",
        "latitude": "",
        "longitude": "",
        "home_country": ""
    })
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    const [pagination, setPagination] = useState({
        current_page: 1,
        per_page: 10,
        total: 0,
        last_page: 1,
    });
    const [filters, setFilters] = useState({});

    const [rowData, setRowData] = useState([]);
    const [colDefs] = useState([
        { field: "id", headerName: "ID", minWidth: 50, hide: true, colId: "id" },
        { field: "first_name", headerName: "First Name", minWidth: 180, colId: "first_name" },
        { field: "middle_name", headerName: "Mid Name", minWidth: 180, colId: "middle_name" },
        { field: "last_name", headerName: "Last Name", minWidth: 180, colId: "last_name" },
        { field: "email", headerName: "Email", minWidth: 180, colId: "email" },
        { field: "phone_number", headerName: "Phone Num", filter: "agNumberColumnFilter", minWidth: 180, colId: "phone_number" },
        { field: "address", headerName: "Address", minWidth: 180, colId: "address" },
        { field: "home_ownership_map", headerName: "Home Ownership", minWidth: 180, colId: "home_ownership_map" },
        { field: "birthdate", headerName: "Birthdate", minWidth: 180, colId: "birthdate" },

        { field: "national_number", headerName: "National Num", filter: "agNumberColumnFilter", minWidth: 180, colId: "national_number" },
        { field: "gender", headerName: "Gender", minWidth: 180, colId: "gender" },
        { field: "nationality", headerName: "Nationality", minWidth: 180, colId: "nationality" },
        { field: "civil_status", headerName: "Civil Status", minWidth: 180, colId: "civil_status" },
        { field: "number_of_children", headerName: "Num Of Children", minWidth: 180, colId: "number_of_children" },

        { field: "work_position", headerName: "Work Position", minWidth: 180, colId: "work_position" },
        { field: "salary", headerName: "Salary", filter: "agNumberColumnFilter", minWidth: 180, colId: "salary" },
        { field: "previous_default_map", headerName: "Loan Default", filter: "agNumberColumnFilter", minWidth: 180, colId: "previous_default_map" },

        {
            headerName: "Actions",
            maxWidth: 120,
            cellRenderer: (params) => (
                <div className="flex justify-center items-center w-full h-full">
                    <button
                        onClick={() => navigate('/user-details', { state: { userID: params.data.id } })}
                        className="px-2 py-1 bg-blue-100 text-blue-600 rounded text-xs hover:bg-blue-200"
                    >
                        View
                    </button>
                </div>
            ),
        },
    ]);

    const dashboardCards = [
        {
            title: "Total Users",
            value: rowData.length,
            description: "All registered users",
            color: "blue",
            icon: <FaUsers size={22} />,
            change: "+12%",
        },
        {
            title: "Active Users",
            value: rowData.filter(u => u.status === "active").length,
            description: `${(
                (rowData.filter(u => u.status === "active").length / (rowData.length || 1)) *
                100
            ).toFixed(1)}% of total`,
            color: "green",
            icon: <FaUserCheck size={22} />,
        },
        {
            title: "New This Month",
            value: 3,
            description: "Joined this month",
            color: "purple",
            icon: <FaUserPlus size={22} />,
        },
        {
            title: "Avg. Age",
            value: 32,
            description: "Average user age",
            color: "orange",
            icon: <MdOutlineCake size={22} />,
        },
    ];

    const [fetchLoading, setFetchLoading] = useState(false);
    const [fetchError, setFetchError] = useState("");


    useEffect(() => {
        fetchUsers(pagination.current_page)
    }, [pagination.current_page, pagination.per_page, filters])


    const handleFilterChange = useCallback(
        debounce((model) => {
            setFilters(model);
        }, 2000),
        []
    );

    const handleLocationPick = (latlng) => {
        setNewUser(prev => ({
            ...prev,
            latitude: latlng.lat,
            longitude: latlng.lng,
        }));
        console.log("MM")
        console.log(latlng)
    };



    const fetchUsers = async (page = 1) => {
        setFetchLoading(true)
        setFetchError("")
        try {
            const response = await getAllUsers(page, pagination.per_page, { filters })
            if (response.data.success) {
                console.log(response.data)
                setRowData(response.data.data)
                setPagination(response.data.pagination)
            }
        }
        catch (err) {
            setFetchError(handleAxiosError(err))
        }
        finally {
            setFetchLoading(false);
        }
    }


    const handleConfirm = async (e) => {
        e.preventDefault()


        if (!newUser.gender || !newUser.nationality || !newUser.home_ownership_map || !newUser.civil_status) {
            toast.error("please fill all fields");
            return
        }

        if (!newUser.latitude || !newUser.longitude) {
            setError("Please select user location on the map");
            return;
        }

        setError("")
        setLoading(true)
        try {
            const response = await register({
                ...newUser,
                birthdate: formatDateForBackend(newUser.birthdate)
            })
            console.log(response.data)
            if (response.data.success) {
                setOpen(false)
                fetchUsers()
                // setRowData(prev => prev.map(item =>
                //     item.id === response.data.data.account_id ? { ...item, status: response.data.data.status } : item
                // ))
            }
        }
        catch (err) {
            setError(handleAxiosError(err))
        }
        finally {
            setLoading(false);
        }
    }

    return (
        < >
            <Toaster richColors position="top-right" />
            <div className="content flex flex-col gap-4">

                <div className={`grid md:grid-cols-[1fr_1fr] xl:${canCreateUser ? 'grid-cols-[1fr_1fr_1fr_1fr_70px]' : 'grid-cols-4'} items-start gap-3 xl:gap-5!`}>
                    {dashboardCards.map((card, index) => (
                        <DashReportCard
                            key={index}
                            title={card.title}
                            value={card.value}
                            description={card.description}
                            color={card.color}
                            icon={card.icon}
                            change={card.change || null}
                            className="flex"
                        />
                    ))}
                    {canCreateUser && (
                        <>
                            <div className='flex items-center p-4 gap-4 xl:hidden'>
                                <MainBtn details={{ icon: <FaPlus />, classes: "main-btn self-center justify-self-center rounded-[50%]! py-6!", onclick: () => setOpen(true) }} />
                                <h4 className='text-text-primary! text-normal! mb-0'>Add New User</h4>
                            </div>
                            <MainBtn details={{ btnTitle: "Add User", icon: <FaPlus />, classes: "hidden! xl:block! main-btn self-center justify-self-center rounded-[50%]! py-6!", onclick: () => setOpen(true) }} />
                        </>
                    )}
                </div>

                <DataTable
                    fetchData={fetchUsers}
                    fetchLoading={fetchLoading}
                    fetchError={fetchError}
                    rowData={rowData}

                    columns={colDefs}
                    allColumns={["first_name", "middle_name", "last_name", "email", "phone_number",
                        "address", "home_ownership_map", "birthdate", "national_number", "gender", "nationality", "civil_status",
                        "number_of_children", "work_position", "salary", "previous_default_map"]}
                    visibleColumnsDefault={["first_name", "last_name", "email", "phone_number", "national_number", "gender"]}
                    hiddenColumnsDefault={["middle_name", "address", "home_ownership_map", "birthdate", "nationality", "civil_status",
                        "number_of_children", "work_position", "salary", "previous_default_map"]}

                    pagination={pagination}
                    setPagination={setPagination}
                    onFilterChange={handleFilterChange}

                />

                {/* <MainBtn details={{ title: 'Add User', icon: <FaPlus />, classes: "main-btn", onclick: () => setOpen(true) }} /> */}

                <FormDialog
                    open={open}
                    onClose={() => {
                        setOpen(false)
                        setError("")
                        setNewUser({
                            "first_name": "",
                            "middle_name": "",
                            "last_name": "",
                            "email": "",
                            "password": "",
                            "national_number": "",
                            "phone_number": "",
                            "salary": "",
                            "gender": "",
                            "birthdate": "",
                            "work_position": "",
                            "employer_name": "",
                            "employment_years": "",
                            "address": "",
                            "civil_status": "",
                            "number_of_children": "",
                            "nationality": "",
                            "home_ownership_map": "",
                            "latitude": "",
                            "longitude": "",
                            "home_country": ""
                        })
                    }}
                    title="Create User "
                >
                    <form
                        onSubmit={handleConfirm}
                        className="flex flex-col gap-4 p-2 modal-form"
                    >
                        {error && <Alert className='mb-10! text-small' key="danger" variant="danger">
                            {error}
                        </Alert>
                        }

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">First Name</label>
                            <input
                                type="text"
                                name="first_name"
                                value={newUser.first_name}
                                onChange={(e) => handleChange(e, "first_name", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Middle Name</label>
                            <input
                                type="text"
                                name="middle_name"
                                value={newUser.middle_name}
                                onChange={(e) => handleChange(e, "middle_name", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Last Name</label>
                            <input
                                type="text"
                                name="last_name"
                                value={newUser.last_name}
                                onChange={(e) => handleChange(e, "last_name", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Email</label>
                            <input
                                type="email"
                                name="email"
                                value={newUser.email}
                                onChange={(e) => handleChange(e, "email", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Password</label>
                            <input
                                type="password"
                                name="password"
                                value={newUser.password}
                                onChange={(e) => handleChange(e, "password", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <Select
                            label="Nationality"
                            options={nationalityOptions}
                            name="nationality"
                            value={newUser.nationality}
                            onChange={(val) => handleChange(val, "nationality", newUser, setNewUser)}
                            def="Select Nationality"
                            position='absolute!'
                        />

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">National Number</label>
                            <input
                                type="text"
                                name="national_number"
                                value={newUser.national_number}
                                onChange={(e) => handleChange(e, "national_number", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Phone Number</label>
                            <input
                                type="text"
                                name="phone_number"
                                value={newUser.phone_number}
                                onChange={(e) => handleChange(e, "phone_number", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <Select
                            label="Gender"
                            options={genderOptions}
                            name="gender"
                            value={newUser.gender}
                            onChange={(val) => handleChange(val, "gender", newUser, setNewUser)}
                            def="Select Gender"
                            position='absolute!'
                        />

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Birthdate</label>
                            <input
                                type="date"
                                name="birthdate"
                                value={newUser.birthdate}
                                onChange={(e) => handleChange(e, "birthdate", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Work Position</label>
                            <input
                                type="text"
                                name="work_position"
                                value={newUser.work_position}
                                onChange={(e) => handleChange(e, "work_position", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Salary</label>
                            <input
                                type="number"
                                name="salary"
                                value={newUser.salary}
                                onChange={(e) => handleChange(e, "salary", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Employer Name</label>
                            <input
                                type="text"
                                name="employer_name"
                                value={newUser.employer_name}
                                onChange={(e) => handleChange(e, "employer_name", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Employment Years</label>
                            <input
                                type="number"
                                name="employment_years"
                                value={newUser.employment_years}
                                onChange={(e) => handleChange(e, "employment_years", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Home Country</label>
                            <input
                                type="text"
                                name="home_country"
                                value={newUser.home_country}
                                onChange={(e) => handleChange(e, "home_country", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <Select
                            label="Home OwnerShip"
                            options={["RENT", "OWN", "MORTGAGE", "OTHER"]}
                            name="home_ownership_map"
                            value={newUser.home_ownership_map}
                            onChange={(val) => handleChange(val, "home_ownership_map", newUser, setNewUser)}
                            def="Select Home Ownership "
                            position='absolute!'
                        />

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Address</label>
                            <input
                                type="text"
                                name="address"
                                value={newUser.address}
                                onChange={(e) => handleChange(e, "address", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <Map
                            selectable={true}
                            selectedLocation={
                                newUser.latitude
                                    ? { lat: newUser.latitude, lng: newUser.longitude }
                                    : null
                            }
                            onSelectLocation={handleLocationPick}
                        />

                        {/* {newUser.latitude && (
                            <p className="text-xs text-gray-600 mt-1">
                                📍 {newUser.latitude.toFixed(6)}, {newUser.longitude.toFixed(6)}
                            </p>
                        )} */}

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Longitude</label>
                            <input
                                type="text"
                                name="longitude"
                                value={newUser.longitude}
                                onChange={(e) => handleChange(e, "longitude", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Latitude</label>
                            <input
                                type="text"
                                name="latitude"
                                value={newUser.latitude}
                                onChange={(e) => handleChange(e, "latitude", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>

                        <Select
                            label="Civil Status"
                            options={civilStatusOptions}
                            name="civil_status"
                            value={newUser.civil_status}
                            onChange={(val) => handleChange(val, "civil_status", newUser, setNewUser)}
                            def="Select Civil Status"
                            position='absolute!'
                        />

                        <div className="flex items-center gap-3">
                            <label className="block mb-1">Num Of Children</label>
                            <input
                                type="number"
                                name="number_of_children"
                                value={newUser.number_of_children}
                                onChange={(e) => handleChange(e, "number_of_children", newUser, setNewUser)}
                                required
                                className="w-full border rounded p-2"
                            />
                        </div>


                        <div className="flex justify-between mt-4">
                            <button
                                type="button"
                                onClick={() => setOpen(false)}
                                className="cancel-btn"
                            >
                                Cancel
                            </button>

                            <button type="submit" className="confirm-btn" disabled={loading}>
                                {loading ? "Creating..." : "Create"}
                            </button>
                        </div>
                    </form>

                </FormDialog>
                {/* <NavLinkComp name={"User details"} path={"/user-details"} /> */}
            </div>
        </  >
    )
}

export default AllUsers