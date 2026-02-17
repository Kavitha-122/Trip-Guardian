import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X, Car, LogOut } from 'lucide-react';

const Navbar = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const userInfo = JSON.parse(localStorage.getItem('userInfo'));
    const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

    const handleLogout = () => {
        localStorage.removeItem('userInfo');
        navigate('/login');
        setIsMobileMenuOpen(false);
    };

    const isActive = (path) => location.pathname === path;

    const navLinks = [
        { to: '/', label: 'Home' },
        ...(userInfo?.role === 'staff' ? [{ to: '/staff-dashboard', label: 'Staff Terminal' }] : []),
        ...(userInfo?.role === 'driver' ? [{ to: '/driver-dashboard', label: 'Driver Terminal' }] : []),
        ...(userInfo?.role === 'user' || !userInfo ? [
            { to: '/dashboard', label: 'Rent a Cab' },
            { to: '/fare-breakdown', label: 'Fare' }
        ] : []),
    ];

    return (
        <nav className="sticky top-0 z-50 bg-white shadow-soft">
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex items-center justify-between h-16 sm:h-20">
                    {/* Logo */}
                    <Link to="/" className="flex items-center gap-2 group">
                        <div className="p-2 bg-secondary rounded-lg group-hover:bg-primary transition-colors">
                            <Car className="w-6 h-6 text-primary group-hover:text-secondary" />
                        </div>
                        <span className="text-xl sm:text-2xl font-bold text-gray-900">
                            <span className="text-secondary">Trip</span>
                            <span className="text-primary ml-1">Guardian AI</span>
                        </span>
                    </Link>

                    {/* Desktop Navigation */}
                    <div className="hidden md:flex items-center gap-6">
                        {navLinks.map((link) => (
                            <Link
                                key={link.to}
                                to={link.to}
                                className={`font-medium transition-colors ${isActive(link.to)
                                    ? 'text-primary'
                                    : 'text-gray-600 hover:text-primary'
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}

                        {userInfo ? (
                            <div className="flex items-center gap-6 border-l pl-6 ml-2 border-gray-100">
                                <span className="text-gray-700 font-medium">
                                    Hi, {userInfo.name}
                                </span>
                                <button
                                    onClick={handleLogout}
                                    className="flex items-center gap-2 px-4 py-2 bg-gray-50 hover:bg-red-50 text-gray-700 hover:text-red-600 rounded-lg font-medium transition-colors border border-gray-100 group"
                                >
                                    <LogOut className="w-4 h-4 text-gray-400 group-hover:text-red-500" />
                                    <span>Logout</span>
                                </button>
                            </div>
                        ) : (
                            <>
                                <Link
                                    to="/cab-rental"
                                    className="px-6 py-3 bg-yellow-400 text-black font-semibold rounded-xl shadow-lg shadow-yellow-500/30 hover:-translate-y-0.5 transition"
                                >
                                    Rent a Cab
                                </Link>
                                <Link
                                    to="/signup"
                                    className="px-5 py-2 bg-secondary hover:bg-secondary-light text-white rounded-lg font-medium transition-all shadow-soft"
                                >
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>

                    {/* Mobile Menu Button */}
                    <button
                        onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                        className="md:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
                        aria-label="Toggle menu"
                    >
                        {isMobileMenuOpen ? (
                            <X className="w-6 h-6 text-gray-700" />
                        ) : (
                            <Menu className="w-6 h-6 text-gray-700" />
                        )}
                    </button>
                </div>
            </div>

            {/* Mobile Menu */}
            {isMobileMenuOpen && (
                <div className="md:hidden bg-white border-t border-gray-100 shadow-medium">
                    <div className="px-4 py-4 space-y-3">
                        {navLinks.map((link) => (
                            <Link
                                key={link.to}
                                to={link.to}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={`block px-4 py-2 rounded-lg font-medium transition-colors ${isActive(link.to)
                                    ? 'bg-primary text-secondary'
                                    : 'text-gray-700 hover:bg-gray-50'
                                    }`}
                            >
                                {link.label}
                            </Link>
                        ))}

                        {userInfo ? (
                            <>
                                <div className="px-4 py-2 text-gray-700 font-medium">
                                    Hi, {userInfo.name}
                                </div>
                                <button
                                    onClick={handleLogout}
                                    className="w-full text-left px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <>
                                <Link
                                    to="/login"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="block px-4 py-2 text-gray-700 hover:bg-gray-50 rounded-lg font-medium transition-colors"
                                >
                                    Login
                                </Link>
                                <Link
                                    to="/signup"
                                    onClick={() => setIsMobileMenuOpen(false)}
                                    className="block px-4 py-2 bg-secondary text-white rounded-lg font-medium text-center transition-all"
                                >
                                    Sign Up
                                </Link>
                            </>
                        )}
                    </div>
                </div>
            )}
        </nav>
    );
};

export default Navbar;

