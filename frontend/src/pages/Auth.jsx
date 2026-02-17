import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import axios from 'axios';
import {
    User,
    Shield,
    Mail,
    Lock,
    Phone,
    UserPlus,
    LogIn,
    ArrowRight,
    Key,
    CheckCircle2,
    Eye,
    EyeOff
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

const Auth = () => {
    const navigate = useNavigate();
    const location = useLocation();

    // Determine initial state based on path or default
    const isLoginPage = location.pathname.includes('login');
    const isAdminPath = location.pathname.includes('admin');
    const isStaffPath = location.pathname.includes('staff');
    const isDriverPath = location.pathname.includes('driver');

    const [isLogin, setIsLogin] = useState(isLoginPage);
    const [role, setRole] = useState(() => {
        if (isAdminPath) return 'admin';
        if (isStaffPath) return 'staff';
        if (isDriverPath) return 'driver';
        return 'user';
    });
    const [showPassword, setShowPassword] = useState(false);
    // ... rest of state ...

    // Sync role if path changes
    useEffect(() => {
        if (isAdminPath) setRole('admin');
        else if (isStaffPath) setRole('staff');
        else if (isDriverPath) setRole('driver');
        else if (location.pathname === '/login' || location.pathname === '/signup') setRole('user');
    }, [location.pathname]);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        password: '',
        accessCode: '' // For admins
    });

    const handleChange = (e) => {
        setFormData({ ...formData, [e.target.name]: e.target.value });
        setError('');
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError('');

        const endpoint = role === 'admin'
            ? `${import.meta.env.VITE_API_BASE_URL}/api/admin/${isLogin ? 'login' : 'register'}`
            : `${import.meta.env.VITE_API_BASE_URL}/api/users/${isLogin ? 'login' : 'register'}`;

        try {
            const res = await axios.post(endpoint, { ...formData, role: role });

            if (role === 'admin') {
                localStorage.setItem('adminToken', res.data.token);
                localStorage.setItem('adminInfo', JSON.stringify(res.data));
                setSuccess('Access Granted. Initializing Command Center...');
                setTimeout(() => navigate('/admin/dashboard'), 1500);
            } else {
                localStorage.setItem('token', res.data.token);
                localStorage.setItem('userInfo', JSON.stringify(res.data));
                setSuccess('Authenticated. Redirecting...');

                setTimeout(() => {
                    if (res.data.role === 'staff') navigate('/staff-dashboard');
                    else if (res.data.role === 'driver') navigate('/driver-dashboard');
                    else navigate('/dashboard');
                }, 1500);
            }
        } catch (err) {
            setError(err.response?.data?.message || 'Authentication failed. Please check your credentials.');
        } finally {
            setLoading(false);
        }
    };

    const getRoleTitle = () => {
        switch (role) {
            case 'admin': return 'Administrator';
            case 'staff': return 'Staff Member';
            case 'driver': return 'Fleet Driver';
            default: return 'Customer';
        }
    };

    return (
        <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 relative overflow-hidden">
            {/* Background elements */}
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
                <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-yellow-400/10 blur-[120px] rounded-full" />
                <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-yellow-500/10 blur-[120px] rounded-full" />
            </div>

            <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="w-full max-w-lg z-10"
            >
                {/* Brand Header */}
                <div className="text-center mb-8">
                    <div className="flex items-center justify-center gap-3 mb-4">
                        <div className="w-12 h-12 bg-yellow-400 rounded-2xl flex items-center justify-center shadow-lg shadow-yellow-400/20 rotate-3">
                            <Shield className="w-7 h-7 text-white" />
                        </div>
                        <h1 className="text-3xl font-black text-gray-900 tracking-tighter">Trip Guardian AI</h1>
                    </div>
                    <p className="text-gray-500 font-medium">Global Fleet Control & Booking Portal</p>
                </div>

                <div className="bg-white border border-gray-100 rounded-[2.5rem] shadow-2xl overflow-hidden">
                    {/* Role tabs removed to favor specific URL doors */}

                    <div className="p-8 md:p-12">
                        {/* Header */}
                        <div className="mb-10 text-center">
                            <div className="inline-flex px-3 py-1 rounded-full bg-yellow-100 text-yellow-700 text-[10px] font-black uppercase tracking-widest mb-3">
                                {getRoleTitle()} Entry
                            </div>
                            <h2 className="text-2xl font-bold text-gray-900 mb-2">{isLogin ? 'Secure Login' : 'System Initialize'}</h2>
                            <p className="text-gray-500 text-sm font-medium">
                                {isLogin ? `Access the ${getRoleTitle()} terminal.` : `Register your ${getRoleTitle()} credentials.`}
                            </p>
                        </div>

                        {/* Notifications */}
                        <AnimatePresence mode="wait">
                            {error && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0 }}
                                    className="mb-6 p-4 bg-red-500/10 border border-red-500/20 rounded-2xl text-red-500 text-xs font-bold overflow-hidden"
                                >
                                    {error}
                                </motion.div>
                            )}
                            {success && (
                                <motion.div
                                    initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0 }}
                                    className="mb-6 p-4 bg-green-500/10 border border-green-500/20 rounded-2xl text-green-500 text-xs font-bold flex items-center gap-2 overflow-hidden"
                                >
                                    <CheckCircle2 className="w-4 h-4" />
                                    {success}
                                </motion.div>
                            )}
                        </AnimatePresence>

                        <form onSubmit={handleSubmit} className="space-y-5">
                            {!isLogin && (
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Full Name</label>
                                    <div className="relative">
                                        <User className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            type="text" name="name" required
                                            onChange={handleChange}
                                            className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 pl-12 pr-4 text-gray-900 focus:outline-none focus:ring-2 ring-yellow-400/30 transition-all text-sm"
                                            placeholder="John Doe"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Account Identifier</label>
                                <div className="relative">
                                    <Mail className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input
                                        type="email" name="email" required
                                        onChange={handleChange}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 pl-12 pr-4 text-gray-900 focus:outline-none focus:ring-2 ring-yellow-400/30 transition-all text-sm"
                                        placeholder="user@example.com"
                                    />
                                </div>
                            </div>

                            {!isLogin && role === 'user' && (
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Contact Terminal</label>
                                    <div className="relative">
                                        <Phone className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            type="tel" name="phone" required
                                            onChange={handleChange}
                                            className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 pl-12 pr-4 text-gray-900 focus:outline-none focus:ring-2 ring-yellow-400/30 transition-all text-sm"
                                            placeholder="+1 234 567 890"
                                        />
                                    </div>
                                </div>
                            )}

                            <div className="space-y-1.5">
                                <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Security Key</label>
                                <div className="relative">
                                    <Lock className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                    <input
                                        type={showPassword ? "text" : "password"} name="password" required
                                        onChange={handleChange}
                                        className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 pl-12 pr-12 text-gray-900 focus:outline-none focus:ring-2 ring-yellow-400/30 transition-all text-sm"
                                        placeholder="••••••••••••"
                                    />
                                    <button
                                        type="button" onClick={() => setShowPassword(!showPassword)}
                                        className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                                    >
                                        {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                                    </button>
                                </div>
                            </div>

                            {!isLogin && role === 'admin' && (
                                <div className="space-y-1.5">
                                    <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest ml-1">Master Access Code</label>
                                    <div className="relative">
                                        <Key className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                                        <input
                                            type="password" name="accessCode" required
                                            onChange={handleChange}
                                            className="w-full bg-gray-50 border border-gray-200 rounded-2xl py-3.5 pl-12 pr-4 text-gray-900 focus:outline-none focus:ring-2 ring-yellow-400/30 transition-all text-sm"
                                            placeholder="ADMIN123"
                                        />
                                    </div>
                                </div>
                            )}

                            <button
                                type="submit" disabled={loading}
                                className="w-full py-4 bg-yellow-400 hover:bg-yellow-500 disabled:bg-yellow-400/50 text-black rounded-2xl text-sm font-black flex items-center justify-center gap-3 transition-all shadow-xl shadow-yellow-400/20 active:scale-[0.98] mt-4"
                            >
                                {loading ? (
                                    <>
                                        <div className="w-5 h-5 border-2 border-black/30 border-t-black rounded-full animate-spin" />
                                        Authenticating...
                                    </>
                                ) : (
                                    <>
                                        {isLogin ? <LogIn className="w-4 h-4" /> : <UserPlus className="w-4 h-4" />}
                                        {isLogin ? 'Access Dashboard' : 'Initialize Account'}
                                        <ArrowRight className="w-4 h-4 ml-1" />
                                    </>
                                )}
                            </button>
                        </form>

                        <div className="mt-8 pt-8 border-t border-gray-200 text-center">
                            <p className="text-gray-500 text-sm font-medium">
                                {isLogin ? "Don't have an account yet?" : "Already possess an account?"}
                                <button
                                    onClick={() => setIsLogin(!isLogin)}
                                    className="ml-2 text-yellow-600 hover:text-yellow-500 font-bold transition-all"
                                >
                                    {isLogin ? 'Create One' : 'Log In Here'}
                                </button>
                            </p>
                        </div>
                    </div>
                </div>
            </motion.div>
        </div>
    );
};

export default Auth;
