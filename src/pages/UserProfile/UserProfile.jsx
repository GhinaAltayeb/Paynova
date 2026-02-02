import React, { useState } from 'react';
import {
    Card,
    Badge,
} from 'react-bootstrap';

import { useUser } from '@/UseContext/User';
import MainCard from '@/components/components/Cards/MainCard';
import { MainBtn } from '@/components/components/Buttons/ButtonComp';
import ResetPassModal from './ResetPassModal';
import { formatDate } from '@/util/format';

import {
    FaUser,
    FaEnvelope,
    FaPhone,
    FaMapMarkerAlt,
    FaBirthdayCake,
    FaTransgender,
    FaFlag,
    FaHeart,
    FaKey,

} from 'react-icons/fa';
import { MdAccountCircle, MdOutlineUpdate, MdOutlineRememberMe } from "react-icons/md";
import { BiSolidIdCard } from "react-icons/bi"

import './UserProfile.css';
const UserProfile = () => {
    const { user } = useUser()
    const [resetPassModal, setResetPassModal] = useState(false)

    const personalInfo = [
        { icon: <FaEnvelope />, label: "Email Address", value: user.email },
        { icon: <FaPhone />, label: "Phone Number", value: user.phone_number },
        { icon: <FaMapMarkerAlt />, label: "Address", value: user.address },
        { icon: <FaBirthdayCake />, label: "Birthdate", value: formatDate(user.birthdate) },
    ]

    const identityInfo = [
        { icon: <FaTransgender />, label: "Gender", value: user.gender },
        { icon: <FaFlag />, label: "Nationality", value: user.nationality },
        { img: "/images/nationalNumber.png", label: "National Number", value: ("*").repeat(user.national_number.length - 3) + (user.national_number).slice(-3) },
        { icon: <FaHeart />, label: "Civil Status", value: user.civil_status },
    ]

    const accountInfo = [
        { icon: <MdOutlineRememberMe size={25} />, label: "Member Since", value: formatDate(user.created_at) },
        { icon: <MdOutlineUpdate size={25} />, label: "Last Profile Update", value: formatDate(user.updated_at) },
    ]

    if (!user) {
        return <div className='flex justify-center size-full'><span className="loader">Load&nbsp;ng</span></div>;
    }

    return (
        < >
            <div className='content flex flex-col gap-5'>
                {/* Header Section */}
                <MainCard className="profile-header-card">
                    <Card.Body className="text-center">
                        <div className="avatar-section flex flex-col items-center">
                            <MainBtn details={{ title: "Reset Password", classes: 'main-btn warning-btn text-medium! self-end', icon: <FaKey />, onclick: () => setResetPassModal(true) }} />
                            <div className="user-avatar">
                                <FaUser className='fill-bg-primary' size={40} />
                            </div>
                            <h1 className="user-name">
                                {user.first_name} {user.middle_name} {user.last_name}
                            </h1>
                            <Badge bg='' className="verified-badge">
                                Verified Account
                            </Badge>
                        </div>
                    </Card.Body>
                </MainCard>

                <ResetPassModal
                    open={resetPassModal}
                    onClose={() => setResetPassModal(false)}
                    title="Reset Password"
                />

                {/* Personal Information */}
                <div className='grid md:grid-cols-3 gap-5'>
                    {/* Contact Information */}
                    <div >
                        <Card className="info-card h-100">
                            <Card.Header className="card-header-custom">
                                <FaUser className="me-2" />
                                Personal Information
                            </Card.Header>
                            <Card.Body>
                                {personalInfo?.map((card) => (
                                    <InfoCard key={card.label} item={card} />
                                ))}
                            </Card.Body>
                        </Card>
                    </div>

                    {/* Identity Information */}
                    <div >
                        <Card className="info-card h-100">
                            <Card.Header className="card-header-custom">
                                <BiSolidIdCard size={25} />
                                Identity Information
                            </Card.Header>
                            <Card.Body>
                                {identityInfo?.map((card) => (
                                    <InfoCard key={card.label} item={card} />
                                ))}
                            </Card.Body>
                        </Card>
                    </div>

                    {/* Account Information */}
                    <div >
                        <Card className="info-card h-100">
                            <Card.Header className="card-header-custom">
                                <MdAccountCircle size={25} />
                                Account Information
                            </Card.Header>
                            <Card.Body>
                                {accountInfo?.map((card) => (
                                    <InfoCard key={card.label} item={card} />
                                ))}
                            </Card.Body>
                        </Card>
                    </div>
                </div>
            </div>
        </ >
    );
};

export default UserProfile;

export function InfoCard({ item, showBorder = true, isLast = false, onClick }) {
    return (
        <div onClick={onClick} className={`info-item ${!showBorder || isLast ? 'border-0' : ''} ${onClick ? 'cursor-pointer' : ''}`}>
            <div className="info-icon">
                {item.icon ? item.icon : <img src={item.img} className='size-10' alt="" />}
            </div>
            <div className="info-content">
                <label>{item.label}</label>
                <p>{item.value}</p>
            </div>
        </div>
    )
}
