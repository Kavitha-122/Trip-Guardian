import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { Car, LogOut } from 'lucide-react';

const UserLayout = ({ children }) => {
    const navigate = useNavigate();

    let userInfo = {};
    try {
        userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
    } catch (e) {
        console.error('Error parsing userInfo', e);
    }

    const handleLogout = () => {
        localStorage.removeItem('token');
        localStorage.removeItem('userInfo');
        navigate('/login');
    };

    const navItems = [
        { label: 'Dashboard', path: '/dashboard' },
    ];

    return (
        <div className="flex flex-col min-h-screen bg-[#f8f9fb] text-gray-800 font-sans">
            {/* Redundant header removed - now using main Navbar */}

            {/* Main Content */}
            <main className="flex-1 flex flex-col items-center py-10 px-4 relative">
                <div className="w-full max-w-7xl">
                    {children}
                </div>
            </main>
        </div>
    );
};

export default UserLayout;
