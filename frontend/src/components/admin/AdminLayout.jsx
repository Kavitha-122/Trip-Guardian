import React from 'react';
import { NavLink, useNavigate, Outlet } from 'react-router-dom';
import {
    LayoutDashboard,
    Car,
    Users,
    MapPin,
    BarChart3,
    LogOut,
    ShieldCheck,
    Bell,
    Search,
    TrendingUp,
    MessageSquare
} from 'lucide-react';

const AdminLayout = () => {
    const navigate = useNavigate();

    let adminInfo = {};
    try {
        adminInfo = JSON.parse(localStorage.getItem('adminInfo') || '{}');
    } catch (e) {
        console.error('Error parsing adminInfo', e);
    }

    const handleLogout = () => {
        localStorage.removeItem('adminToken');
        localStorage.removeItem('adminInfo');
        navigate('/admin/login');
    };

    const navItems = [
        { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
        { path: '/admin/vehicles', icon: Car, label: 'Vehicles' },
        { path: '/admin/drivers', icon: ShieldCheck, label: 'Drivers' },
        { path: '/admin/trips', icon: MapPin, label: 'Trips' },
        { path: '/admin/users', icon: Users, label: 'Users' },
        { path: '/admin/reviews', icon: MessageSquare, label: 'Reviews' },
        { path: '/admin/performance', icon: BarChart3, label: 'Performance' },
    ];

    return (
        <div className="flex h-screen bg-[#f8f9fb] text-gray-700 overflow-hidden font-sans">
            {/* Sidebar */}
            <aside className="w-72 bg-white border-r border-gray-100 flex flex-col h-full transform transition-all duration-300 shadow-sm relative z-20">
                <div className="p-8">
                    <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-yellow-400 rounded-2xl flex items-center justify-center shadow-lg shadow-yellow-400/20 rotate-3">
                            <ShieldCheck className="w-6 h-6 text-black" />
                        </div>
                        <h1 className="text-xl font-black text-gray-900 tracking-tighter uppercase italic">TG Admin</h1>
                    </div>
                </div>

                <nav className="flex-1 px-6 space-y-2 mt-4">
                    {navItems.map((item) => (
                        <NavLink
                            key={item.path}
                            to={item.path}
                            className={({ isActive }) =>
                                `flex items-center gap-4 px-4 py-3.5 rounded-2xl transition-all group relative
                                    ${isActive
                                    ? 'bg-yellow-400 text-black shadow-lg shadow-yellow-400/20'
                                    : 'hover:bg-gray-50 text-gray-400 hover:text-gray-900'}`
                            }
                        >
                            <item.icon className={`w-5 h-5 transition-transform duration-200 group-hover:scale-110`} />
                            <span className="font-black text-[10px] uppercase tracking-widest">{item.label}</span>
                            {item.label === 'Trips' && (
                                <span className="ml-auto bg-yellow-50 text-yellow-700 group-hover:bg-yellow-100 text-[8px] font-black uppercase tracking-widest px-1.5 py-0.5 rounded-lg border border-yellow-200">
                                    Live
                                </span>
                            )}
                        </NavLink>
                    ))}
                </nav>

                <div className="p-6 mt-auto">
                    <div className="bg-gray-50 border border-gray-100 rounded-3xl p-5 relative overflow-hidden group mb-6">
                        <div className="relative z-10">
                            <h4 className="text-gray-900 font-black text-[10px] mb-1 uppercase tracking-widest opacity-50">System Status</h4>
                            <p className="text-[10px] font-bold text-gray-500 mb-4 leading-relaxed uppercase tracking-tighter">Operational & Protected</p>
                        </div>
                        <ShieldCheck className="absolute -right-4 -bottom-4 w-20 h-20 text-yellow-400 opacity-10 group-hover:scale-110 transition-transform" />
                    </div>

                    <button
                        onClick={handleLogout}
                        className="w-full flex items-center gap-4 px-4 py-3.5 rounded-2xl text-gray-400 hover:text-red-500 hover:bg-red-50 transition-all group font-black text-[10px] uppercase tracking-widest"
                    >
                        <LogOut className="w-5 h-5 group-hover:-translate-x-1 transition-transform" />
                        Sign-out
                    </button>
                    <p className="text-[9px] font-black text-gray-300 text-center mt-4 tracking-[0.3em] uppercase">V2.4.0-TG</p>
                </div>
            </aside>

            {/* Main Content */}
            <main className="flex-1 flex flex-col h-full overflow-hidden bg-[#f8f9fb]">
                {/* Header */}
                <header className="h-24 px-10 flex items-center justify-between bg-white/50 backdrop-blur-xl border-b border-gray-100 sticky top-0 z-10">
                    <div className="relative w-96 group">
                        <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 group-focus-within:text-yellow-500 transition-colors" />
                        <input
                            type="text"
                            placeholder="Universal Search..."
                            className="w-full bg-gray-50/50 border border-gray-100 rounded-2xl py-3 pl-12 pr-4 text-[10px] font-black uppercase tracking-widest text-gray-700 focus:outline-none focus:ring-2 ring-yellow-400/20 focus:border-yellow-400/50 transition-all placeholder:text-gray-300"
                        />
                    </div>

                    <div className="flex items-center gap-6">
                        <div className="flex items-center gap-2 bg-yellow-400/10 text-yellow-700 px-4 py-1.5 rounded-xl border border-yellow-400/20">
                            <div className="w-2 h-2 bg-yellow-500 rounded-full animate-pulse" />
                            <span className="text-[10px] font-black uppercase tracking-widest">Master Auth</span>
                        </div>

                        <div className="flex items-center gap-4 pl-6 border-l border-gray-100">
                            <div className="text-right">
                                <p className="text-sm font-black text-gray-900 tracking-tight uppercase italic">{adminInfo.name || 'Admin'}</p>
                                <p className="text-[9px] font-black text-gray-400 uppercase tracking-widest leading-tight">System Authority</p>
                            </div>
                            <div className="w-11 h-11 rounded-2xl bg-yellow-400 shadow-lg shadow-yellow-400/20 border-2 border-white flex items-center justify-center text-black font-black text-xs uppercase">
                                {adminInfo.name?.charAt(0) || 'A'}
                            </div>
                        </div>
                    </div>
                </header>

                {/* Page Content */}
                <div className="flex-1 overflow-y-auto custom-scrollbar p-10">
                    <Outlet />
                </div>
            </main>
        </div>
    );
};

export default AdminLayout;
