import { useUser } from '@/UseContext/User';
import React from 'react'
import { Navigate } from 'react-router';

export default function ProtectedRoute({ permission, children, roles = null }) {
    const { user } = useUser();

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (roles && !roles.includes(user.role)) {
        return <Navigate to="/403" replace />;
    }

    if (permission && !can(user, permission)) {
        return <Navigate to="/403" replace />;
    }

    return children;
}


export const can = (user, permission) => {
    if (!user || !permission) return false;
    return user.permissions?.includes(permission);
};

