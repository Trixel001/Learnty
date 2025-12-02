import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
    children: React.ReactNode;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="w-full h-screen flex items-center justify-center bg-[#0f172a]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 border-4 border-[#0d9488] border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-white text-lg font-['Inter']">Loading...</p>
                </div>
            </div>
        );
    }

    if (!user) {
        // Redirect to auth page but save the attempted location
        return <Navigate to="/auth" state={{ from: location }} replace />;
    }

    return <>{children}</>;
};

interface PublicOnlyRouteProps {
    children: React.ReactNode;
}

export const PublicOnlyRoute: React.FC<PublicOnlyRouteProps> = ({ children }) => {
    const { user, loading } = useAuth();
    const location = useLocation();

    if (loading) {
        return (
            <div className="w-full h-screen flex items-center justify-center bg-[#0f172a]">
                <div className="flex flex-col items-center gap-4">
                    <div className="w-16 h-16 border-4 border-[#0d9488] border-t-transparent rounded-full animate-spin"></div>
                    <p className="text-white text-lg font-['Inter']">Loading...</p>
                </div>
            </div>
        );
    }

    if (user) {
        // If user is already logged in, redirect to home
        const from = (location.state as any)?.from?.pathname || '/home';
        return <Navigate to={from} replace />;
    }

    return <>{children}</>;
};
