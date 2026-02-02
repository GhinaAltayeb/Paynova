import React, { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import {
    Card,
    Badge,
    Button,
    Modal
} from 'react-bootstrap';
import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaMapMarkerAlt,
    FaBirthdayCake,
    FaTransgender,
    FaFlag,
    FaBriefcase,
    FaMoneyBillWave,
    FaHeart,
    FaChild,
    FaEdit,
    FaTrash,
    FaBan,
    FaCheck,
    FaKey,
    FaHistory,
    FaSave,
    FaTimes,
    FaCreditCard,
} from 'react-icons/fa';
import { MdAccountCircle, MdWork, MdOutlineDisabledByDefault } from "react-icons/md";
import { BiSolidIdCard } from "react-icons/bi";

import { Toaster, toast } from 'sonner';
import Select from '@/components/components/Select/Select';
import { InfoCard } from '@/pages/UserProfile/UserProfile';
import MainCard from '@/components/components/Cards/MainCard';
import { MainBtn } from '@/components/components/Buttons/ButtonComp';
import Modals from '@/components/Modals/Modals';
import { IoWarningOutline } from 'react-icons/io5';
import '../Dashboard.css'
import { deleteUser, getUserAccounts, getUserDetails } from '@/lib/UsersManagement';
import FormDialog from '@/components/Modals/FormDialog';
import ResetPassModal from '@/pages/UserProfile/ResetPassModal';
import { editUser } from '../../../lib/UsersManagement';
import { handleAxiosError } from '@/util/handleAxiosError';
import { formatDate, formatDateForBackend, formatSalary } from '@/util/format';
import { finishActionSuccess, setActionLoading } from '@/util/actionLoading';
import { can } from '@/routes/ProtectedRoute';
import { PERMISSIONS } from '@/util/permissions';
import { useUser } from '@/UseContext/User';

const UserManagement = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { user: userContext } = useUser()
    const isAdmin = can(userContext, PERMISSIONS.EDIT_USER_DETAILS)

    const { userID } = location.state || {};
    const [user, setUser] = useState({
        "first_name": "",
        "middle_name": "",
        "last_name": "",
        "email": "",
        "national_number": "",
        "phone_number": "",
        "salary": "",
        "gender": "",
        "birthdate": "",
        "work_position": "",
        "address": "",
        "home_ownership_map": "",
        "previous_default_map": "",
        "civil_status": "",
        "number_of_children": "",
        "nationality": "",
        "updated_at": "",
        "created_at": "",
        "id": userID
    });
    const [accounts, setAccounts] = useState([])

    const [activeTab, setActiveTab] = useState('personal');
    const [isEditing, setIsEditing] = useState(false);
    const [editedUser, setEditedUser] = useState({ ...user });
    const [showDeleteModal, setShowDeleteModal] = useState(false);

    const [fetchLoaing, setFetchLoading] = useState(false);
    const [fetchError, setFetchError] = useState("");
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [actionStatus, setActionStatus] = useState({
        "fetch": { loading: false, error: null },
        "edit": { loading: false, error: null },
        "delete": { loading: false, error: null },
        "getAccounts": { loading: false, error: null },
    });

    // reset passsword
    const [resetPassModal, setResetPassModal] = useState(false)

    // Call it like this:
    useEffect(() => {
        fetchUserData();
    }, [userID]);


    // Create an async function that runs both in parallel
    const fetchUserData = async () => {
        setFetchError("");
        setError("");
        setFetchLoading(true);
        setLoading(true);

        try {
            // Run both requests in parallel
            const [detailsResponse, accountsResponse] = await Promise.all([
                getUserDetails(userID),
                getUserAccounts(userID)
            ]);

            console.log("Details:", detailsResponse.data);
            console.log("Accounts:", accountsResponse.data);

            if (detailsResponse.data.success) {
                setUser(detailsResponse.data.data.user);
            }

            if (accountsResponse.data.success) {
                console.log(accountsResponse.data.data)
                setAccounts(accountsResponse.data.data.map((item) => ({
                    id: item.id,
                    name: item.name,
                    account_type: item.account_type,
                    account_number: item.account_number
                })));
            }
        } catch (err) {
            setFetchError(handleAxiosError(err))
        } finally {
            setFetchLoading(false);
            setLoading(false);
            console.log(accounts);
        }
    };

    // Start editing all fields
    const startEditing = () => {
        setEditedUser({
            ...user,
            birthdate: formatDateForBackend(user.birthdate),
            created_at: formatDateForBackend(user.created_at),
            updated_at: formatDateForBackend(user.updated_at)
        });
        setIsEditing(true);
    };

    // Cancel editing
    const cancelEditing = () => {
        setEditedUser({ ...user });
        setIsEditing(false);
        toast.info('Changes discarded');
    };

    // Save all edits
    const saveAllEdits = async () => {
        setActionLoading(setActionStatus, "edit", true)
        if (!editedUser.first_name.trim() || !editedUser.email.trim()) {
            toast.error('First name and email are required');
            return;
        }

        if (editedUser.birthdate) {
            const birthDate = new Date(editedUser.birthdate);
            if (isNaN(birthDate.getTime())) {
                toast.error('Invalid birthdate format');
                return;
            }
        }

        const EDITABLE_FIELDS = [
            'first_name', 'middle_name', 'last_name', 'email',
            'phone_number', 'address', 'birthdate', 'gender',
            'nationality', 'civil_status', 'number_of_children',
            'work_position', 'salary', 'home_ownership_map'
        ];

        const payload = {};
        let hasChanges = false;

        EDITABLE_FIELDS.forEach(field => {
            const originalValue = user[field];
            const editedValue = editedUser[field];

            // For date fields, normalize comparison
            if (field === 'birthdate') {
                const originalDate = formatDateForBackend(originalValue);
                const editedDate = formatDateForBackend(editedValue);

                if (originalDate !== editedDate) {
                    payload[field] = editedValue;
                    hasChanges = true;
                }
            }
            // For string fields, trim and compare
            else if (typeof originalValue === 'string' && typeof editedValue === 'string') {
                if (originalValue.trim() !== editedValue.trim()) {
                    payload[field] = editedValue;
                    hasChanges = true;
                }
            }
            // For other types
            else if (originalValue !== editedValue) {
                payload[field] = editedValue;
                hasChanges = true;
            }
        });

        // If no changes, show message and return
        if (!hasChanges) {
            setIsEditing(false);
            setActionLoading(setActionStatus, "edit", false)
            toast.info('No changes were made');
            return;
        }

        console.log("Changed fields payload:", payload);
        console.log("Total changed fields:", Object.keys(payload).length);
        try {
            const response = await editUser(user.id, payload);

            if (response.data.success) {
                setUser(prev => ({ ...prev, ...payload }));
                setIsEditing(false);
                setActionLoading(setActionStatus, "edit", false)
                toast.success('Changes saved successfully!');
            }
        }
        // try {
        //     console.log(editedUser)
        //     const response = await editUser(editedUser.id,editedUser)
        //     console.log(response.data)
        //     if (response.data.success) {
        //         setUser({ ...editedUser });
        //         setIsEditing(false);
        //         setActionLoading('edit', false);
        //         toast.success('All changes saved successfully!');
        //     }
        // }
        catch (err) {
            // handleAxiosError(err, setActionLoading, 'edit', false)
            setActionLoading(setActionStatus, 'edit', false, handleAxiosError(err))
        }
        finally {
            finishActionSuccess(setActionStatus, 'edit')
        }
    };

    // Handle input changes
    const handleInputChange = (field, value) => {
        setEditedUser(prev => ({
            ...prev,
            [field]: value
        }));
    };

    // Soft delete of user
    const deleteUserFun = async (userID) => {
        setError("")
        setLoading(true)
        try {
            const response = await deleteUser(userID)
            console.log(response.data)
            if (response.data.success) {
                setShowDeleteModal(false)
                toast.success('User deleted successfully!');
                navigate('/users-management', { replace: true })
            }
        }
        catch (err) {
            setError(handleAxiosError(err))
        }
        finally {
            setLoading(false);
        }
    };


    // Information sections
    const personalInfo = [
        { field: "first_name", icon: <FaUser />, label: "First Name", value: user.first_name, editable: true },
        { field: "middle_name", icon: <FaUser />, label: "Middle Name", value: user.middle_name, editable: true },
        { field: "last_name", icon: <FaUser />, label: "Last Name", value: user.last_name, editable: true },
        { field: "email", icon: <FaEnvelope />, label: "Email Address", value: user.email, editable: true, type: "email" },
        { field: "phone_number", icon: <FaPhone />, label: "Phone Number", value: user.phone_number, editable: true, type: "tel" },
        { field: "address", icon: <FaMapMarkerAlt />, label: "Address", value: user.address, editable: true },
        { field: "home_ownership_map", icon: <FaMapMarkerAlt />, label: "Home OwnerShip", value: user.home_ownership_map, editable: true, type: "select", options: ['RENT', 'OWN', 'MORTGAGE', 'OTHER'] },
        { field: "birthdate", icon: <FaBirthdayCake />, label: "Birthdate", value: formatDate(user.birthdate), editable: true, type: 'date' },
    ];

    const identityInfo = [
        { field: "gender", icon: <FaTransgender />, label: "Gender", value: user.gender, editable: true, type: "select", options: ['male', 'female'] },
        { field: "nationality", icon: <FaFlag />, label: "Nationality", value: user.nationality, editable: true },
        { field: "national_number", icon: <BiSolidIdCard />, label: "National Number", value: user.national_number, editable: false },
        { field: "civil_status", icon: <FaHeart />, label: "Civil Status", value: user.civil_status, editable: true, type: "select", options: ['single', 'married', 'divorced', 'widowed'] },
        { field: "number_of_children", icon: <FaChild />, label: "Number of Children", value: user.number_of_children, editable: true, type: "number" },
    ];

    const professionalInfo = [
        { field: "work_position", icon: <MdWork />, label: "Work Position", value: user.work_position, editable: true },
        { field: "salary", icon: <FaMoneyBillWave />, label: "Salary", value: `$${formatSalary(user.salary)}`, editable: true, type: "number" },
    ];

    const userInfo = [
        { field: "created_at", icon: <MdAccountCircle />, label: "Member Since", value: formatDate(user.created_at), editable: false },
        { field: "updated_at", icon: <FaHistory />, label: "Last Updated", value: formatDate(user.updated_at), editable: false },
        {
            field: "previous_default_map", icon: <MdOutlineDisabledByDefault />, label: "Previous default loans", value: user.previous_default_map
        },
        // { field: "id", icon: <FaUser />, label: "User ID", value: user.id, editable: false },
    ];

    // const userAccounts = [
    //     { field: "account1", icon: <MdAccountCircle />, label: "main_account", value: formatDate(user.created_at), editable: false },
    //     { field: "account2", icon: <FaHistory />, label: "saving_account", value: formatDate(user.updated_at), editable: false },
    //     { field: "account3", icon: <FaUser />, label: "nsnfl_mmm", value: user.id, editable: false },
    // ];

    // Get input type based on field
    const getInputType = (item) => {
        if (item.type) return item.type;
        if (item.field === 'email') return 'email';
        if (item.field === 'phone_number') return 'tel';
        if (item.field === 'salary' || item.field === 'number_of_children') return 'number';
        if (item.field === 'birthdate') return 'date';
        return 'text';
    };

    // Render appropriate input field
    const renderInputField = (item) => {
        const inputType = getInputType(item);
        const currentValue = editedUser[item.field];

        if (item.type === 'select' && item.options) {
            return (
                <Select
                    options={item.options}
                    name="gender"
                    value={currentValue || ''}
                    onChange={(val) => handleInputChange(item.field, val)}
                    def={`Select ${item.label}`}
                />
            );
        }

        if (inputType === 'date') {
            return (
                <input
                    type="date"
                    value={formatDateForBackend(currentValue) || ''}
                    onChange={(e) => handleInputChange(item.field, e.target.value)}
                    className="input-class"
                    max={new Date().toISOString().split('T')[0]}
                />
            );
        }

        return (
            <input
                type={inputType}
                value={currentValue || ''}
                onChange={(e) => handleInputChange(item.field, e.target.value)}
                className="input-class "
                placeholder={`Enter ${item.label}`}
            />
        );
    };

    return (
        < >
            <Toaster richColors position="top-right" />

            <div className="content flex flex-col gap-5 user-details">
                {/* Header Section */}
                {fetchLoaing && <div className='flex justify-center size-full'><span className="loader">Load&nbsp;ng</span></div>}

                {fetchError && fetchError !== "" && (
                    <div className="text-red-500 text-large text-center py-4">{error}</div>
                )}

                {(!fetchLoaing && fetchError === "") &&
                    <>
                        <div className="">
                            {/* User Profile Card */}

                            <MainCard className="w-full">
                                <Card.Body className={`flex flex-col md:grid md:grid-cols-[1fr_1fr_1fr] items-center md:items-start! ${isAdmin ? 'justify-between' : ''}  gap-y-7 text-center p-6`}>
                                    {isAdmin ? (
                                        isEditing ? (
                                            <div className='flex gap-2 self-end md:self-auto' >
                                                <MainBtn details={{ title: actionStatus.edit.loading ? "Saving" : "Save", disabled: actionStatus.edit.loading, classes: 'main-btn confirm-btn text-medium!', icon: <FaSave />, onclick: saveAllEdits }} />
                                                <MainBtn details={{ title: "Cancel", classes: 'main-btn cancel-btn text-medium!', icon: <FaTimes />, onclick: cancelEditing }} />
                                            </div>
                                        ) : (
                                            <MainBtn details={{ title: "Edit", classes: 'main-btn text-medium! self-end md:self-auto w-max!', icon: <FaEdit />, onclick: startEditing }} />
                                        )
                                    ) : (<div></div>)}

                                    {/* User info header */}
                                    <div className={`flex flex-col items-center gap-6`}>
                                        {/* Avatar */}
                                        <div className="user-avatar m-0">
                                            <FaUser className='fill-bg-primary' size={40} />
                                        </div>

                                        {/* User Info */}
                                        <div className="flex flex-col items-center">
                                            <h1 className="text-text-primary! text-large! font-bold mb-2">
                                                {isEditing ? (
                                                    <div className="flex gap-2">
                                                        <input
                                                            type="text"
                                                            value={editedUser.first_name}
                                                            onChange={(e) => handleInputChange('first_name', e.target.value)}
                                                            className="input-class"
                                                            placeholder="First Name"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={editedUser.middle_name}
                                                            onChange={(e) => handleInputChange('middle_name', e.target.value)}
                                                            className="input-class"
                                                            placeholder="Middle Name"
                                                        />
                                                        <input
                                                            type="text"
                                                            value={editedUser.last_name}
                                                            onChange={(e) => handleInputChange('last_name', e.target.value)}
                                                            className="input-class"
                                                            placeholder="Last Name"
                                                        />
                                                    </div>
                                                ) : (
                                                    `${user.first_name} ${user.middle_name} ${user.last_name}`
                                                )}
                                            </h1>
                                            <p className="text-text-primary text-normal mb-3">
                                                {isEditing ? (
                                                    <input
                                                        type="email"
                                                        value={editedUser.email}
                                                        onChange={(e) => handleInputChange('email', e.target.value)}
                                                        className="input-class text-center"
                                                        placeholder="Email Address"
                                                    />
                                                ) : (
                                                    user.email
                                                )}
                                            </p>

                                            <div className="flex flex-col sm:flex-row gap-2 items-center justify-center">
                                                <Badge bg='' className="verified-badge">
                                                    <FaCheck className="me-1" />
                                                    Active
                                                </Badge>

                                                {/* <Badge bg="primary" className="verified-badge">
                                                    User #{user.id}
                                                </Badge> */}
                                                {isEditing ? (
                                                    <input
                                                        type="text"
                                                        value={editedUser.work_position}
                                                        onChange={(e) => handleInputChange('work_position', e.target.value)}
                                                        className="input-class"
                                                        placeholder="Work Position"
                                                    />
                                                ) : (
                                                    <Badge bg="" className="verified-badge bg-text-secondary! capitalize">
                                                        {user.work_position}
                                                    </Badge>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    {/* Action Buttons */}
                                    <div className="flex flex-wrap gap-2 justify-center md:justify-end">
                                        <MainBtn details={{ title: "Reset Password", classes: 'main-btn warning-btn text-medium!', icon: <FaKey />, onclick: () => setResetPassModal(true) }} />
                                        {can(userContext, PERMISSIONS.SOFT_DELETE_USER) && (
                                            <MainBtn details={{ title: "Delete", classes: 'main-btn danger-btn text-medium!', icon: <FaTrash />, onclick: () => setShowDeleteModal(true) }} />
                                        )}
                                    </div>

                                </Card.Body>
                            </MainCard>
                        </div>

                        {/* Edit Mode Banner */}
                        {isEditing && (
                            <div className="edit-banner">
                                <div>
                                    <strong className=' flex items-center gap-2'><FaEdit /> Edit Mode:</strong>
                                    <span>You are currently editing all user fields. Click "Save All" to apply changes or "Cancel" to discard.</span>
                                </div>
                            </div>
                        )}

                        {/* Navigation Tabs */}
                        <MainCard>
                            <Card.Header className="border-b-0">
                                <nav className="flex space-x-1 overflow-x-auto">
                                    {[
                                        { id: 'personal', label: 'Personal Info', icon: <FaUser className="me-2" /> },
                                        { id: 'identity', label: 'Identity', icon: <BiSolidIdCard className="me-2" /> },
                                        { id: 'professional', label: 'Professional', icon: <FaBriefcase className="me-2" /> },
                                        { id: 'user', label: 'UserInfo', icon: <MdAccountCircle className="me-2" /> },
                                        accounts.length > 0 && { id: 'accounts', label: 'User Accounts', icon: <MdAccountCircle className="me-2" /> },
                                    ].map((tab) => (
                                        <button
                                            key={tab.id}
                                            onClick={() => setActiveTab(tab.id)}
                                            className={`flex items-center px-4 py-2 text-medium! font-small rounded-custom! transition-colors whitespace-nowrap ${activeTab === tab.id
                                                ? 'bg-text-secondary text-bg-primary!'
                                                : 'text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                                                }`}
                                        >
                                            {tab.icon}
                                            {tab.label}
                                        </button>
                                    ))}
                                </nav>
                            </Card.Header>

                            <Card.Body className="p-6">
                                {/* Personal Information Tab */}
                                {activeTab === 'personal' && (
                                    <div className="grid md:grid-cols-2 gap-4">
                                        {personalInfo.map((item, index) => (
                                            <BulkEditableInfoCard
                                                key={item.field}
                                                item={item}
                                                isEditing={isEditing}
                                                editedValue={editedUser[item.field]}
                                                renderInputField={renderInputField}
                                                formatDateForDisplay={formatDate}
                                                showBorder={personalInfo.length > 2}
                                                isLast={index === personalInfo.length - 1}
                                            />
                                        ))}
                                    </div>
                                )}

                                {/* Identity Information Tab */}
                                {activeTab === 'identity' && (
                                    <div className="grid md:grid-cols-2 gap-4">
                                        {identityInfo.map((item, index) => (
                                            <BulkEditableInfoCard
                                                key={item.field}
                                                item={item}
                                                isEditing={isEditing}
                                                editedValue={editedUser[item.field]}
                                                renderInputField={renderInputField}
                                                formatDateForDisplay={formatDate}
                                                showBorder={identityInfo.length > 2}
                                                isLast={index === identityInfo.length - 1}
                                            />
                                        ))}
                                    </div>
                                )}

                                {/* Professional Information Tab */}
                                {activeTab === 'professional' && (
                                    <div className="grid md:grid-cols-2 gap-4">
                                        {professionalInfo.map((item, index) => (
                                            <BulkEditableInfoCard
                                                key={item.field}
                                                item={item}
                                                isEditing={isEditing}
                                                editedValue={editedUser[item.field]}
                                                renderInputField={renderInputField}
                                                formatDateForDisplay={formatDate}
                                                showBorder={professionalInfo.length > 2}
                                                isLast={index === professionalInfo.length - 1}
                                            />
                                        ))}
                                    </div>
                                )}

                                {/* User Information Tab */}
                                {activeTab === 'user' && (
                                    <div className="grid md:grid-cols-2 gap-4">
                                        {userInfo.map((item, index) => (
                                            <InfoCard
                                                key={item.field}
                                                item={item}
                                                showBorder={userInfo.length > 2}
                                                isLast={index === userInfo.length - 1}
                                            />
                                        ))}
                                    </div>
                                )}

                                {activeTab === 'accounts' && accounts.length > 0 && (
                                    <div className="grid md:grid-cols-2 gap-4">
                                        {accounts?.map((item, index) => (
                                            <InfoCard
                                                key={index}
                                                item={{ label: item.name, value: item.account_type, icon: <FaCreditCard /> }}
                                                onClick={() => {
                                                    navigate('/account-details', { state: { accountID: item.id } })
                                                }}
                                                showBorder={accounts.length > 2}
                                                isLast={index === accounts.length - 1}
                                            />
                                        ))}
                                    </div>
                                )}
                            </Card.Body>
                        </MainCard>
                    </>
                }

                {/* Delete Confirmation Modal */}
                <Modals open={showDeleteModal}
                    icon={<IoWarningOutline className='stroke-(--bg-danger) fill-(--bg-danger)' />}
                    title="Soft Delete"
                    content={`Are you sure you want to delete this user : ${user.first_name} ${user.last_name} ?`}
                    onClose={() => {
                        setError("")
                        setShowDeleteModal(false)
                    }}
                    onConfirm={() => deleteUserFun(user.id)}
                    cancelText="Cancel"
                    confirmText={loading ? "Deleteing User..." : "Delete User"}
                    classname="bg-bg-danger! text-white"
                    loading={loading}
                    modalError={error}
                />

                {/* Reset pass modal */}
                <ResetPassModal
                    open={resetPassModal}
                    onClose={() => setResetPassModal(false)}
                    title="Reset Password"
                />
            </div>
        </ >
    );
};

const BulkEditableInfoCard = ({ item, isEditing, editedValue, renderInputField, formatDateForDisplay, showBorder = true, isLast = false }) => (
    <div className={`info-item ${!showBorder || isLast ? 'border-0!' : ''}`}>
        <div className="info-icon">
            {item.icon}
        </div>

        <div className="info-content">
            <label>
                {item.label}
            </label>

            {isEditing && item.editable ? (
                renderInputField(item)
            ) : (
                <p>
                    {item.field === 'birthdate' ? formatDateForDisplay(item.value) : item.value}
                </p>
            )}
        </div>
    </div>
)
export default UserManagement;