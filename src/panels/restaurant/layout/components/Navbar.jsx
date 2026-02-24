import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { FaBars, FaBell, FaUser, FaSignOutAlt, FaChevronDown, FaThLarge, FaCog, FaMoon, FaSun } from "react-icons/fa";
import { sidebarMenus } from "./SidebarData.jsx";
import { useAuth } from "../../../../contexts/AuthContext";
import { useTheme } from "../../../../contexts/ThemeContext";
import Button from "../../../../components/ui/button/Button";

export default function Navbar({ toggleSidebar, activeCategory, handleCategoryChange }) {
    const { logout, currentUser } = useAuth();
    const { theme, toggleTheme } = useTheme();
    const navigate = useNavigate();
    const [isDropdownOpen, setIsDropdownOpen] = useState(false);

    const handleLogout = () => {
        logout("restaurant");
        navigate("/restaurant/login");
    };

    const currentUserName = currentUser?.name || "Restaurant Admin";
    const currentUserEmail = currentUser?.email || "admin@restaurant.com";

    return (
        <>
            {isDropdownOpen && (
                <div
                    className="fixed inset-0 z-10 cursor-default"
                    onClick={() => setIsDropdownOpen(false)}
                />
            )}

            <nav className="sticky top-0 z-20 h-16 px-4 md:px-6 flex items-center justify-between 
        bg-white/90 backdrop-blur-md border-b border-gray-200/60 shadow-sm transition-all
        dark:bg-gray-900/90 dark:border-gray-800">

                {/* --- LEFT: BRANDING --- */}
                <div className="flex items-center gap-3 shrink-0">
                    <button
                        onClick={toggleSidebar}
                        className="p-2 text-gray-500 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-all active:scale-95 md:hidden dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-brand-400"
                    >
                        <FaBars size={20} />
                    </button>

                    <Link to="/restaurant" className="group flex items-center gap-3">
                        {/* Logo Box */}
                        <div className="w-10 h-8 bg-gradient-to-br from-brand-600 to-brand-700 rounded-lg flex items-center justify-center text-white font-bold text-xs tracking-wide shadow-lg shadow-brand-500/30">
                            ViRa
                        </div>

                        {/* Brand Text */}
                        <div className="hidden sm:flex flex-col">
                            <span className="text-base font-bold text-gray-800 leading-none tracking-tight dark:text-white">
                                Resto<span className="font-normal text-gray-500 dark:text-gray-400">Manager</span>
                            </span>
                            <span className="text-[10px] font-bold text-brand-500 uppercase tracking-widest leading-none mt-0.5 dark:text-brand-400">
                                POWERED BY ViRa
                            </span>
                        </div>
                    </Link>
                </div>

                {/* --- CENTER: SCROLLABLE TABS (COMPACT) - DESKTOP ONLY --- */}
                <div className="hidden md:flex items-center justify-start gap-1 p-1 bg-gray-100 rounded-lg border border-gray-200 mx-4 overflow-x-auto scrollbar-hide max-w-3xl dark:bg-gray-800 dark:border-gray-700">

                    {/* 1. Dashboard Option */}
                    <button
                        onClick={() => handleCategoryChange("dashboard")}
                        className={`
              relative px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wide transition-all duration-200 shrink-0
              ${activeCategory === "dashboard"
                                ? "text-brand-600 shadow-sm dark:text-brand-400"
                                : "text-gray-500 hover:text-gray-800 hover:bg-gray-200/50 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-white/5"}
            `}
                    >
                        {activeCategory === "dashboard" && (
                            <span className="absolute inset-0 bg-white rounded-md shadow-sm animate-fade-in dark:bg-gray-700" />
                        )}
                        <span className="relative z-10 flex items-center gap-1.5">
                            <FaThLarge size={14} />
                            <span>Dashboard</span>
                        </span>
                    </button>

                    {/* Divider */}
                    <div className="w-px h-3 bg-gray-300 mx-0.5 shrink-0 dark:bg-gray-600"></div>

                    {/* 2. Dynamic Options */}
                    {Object.entries(sidebarMenus).map(([key, menu]) => {
                        if (key === 'dashboard' || key === 'settings') return null;

                        const isActive = activeCategory === key;
                        return (
                            <button
                                key={key}
                                onClick={() => handleCategoryChange(key)}
                                className={`
                  relative px-3 py-1.5 rounded-md text-[11px] font-bold uppercase tracking-wide transition-all duration-200 shrink-0
                  ${isActive
                                        ? "text-brand-600 shadow-sm dark:text-brand-400"
                                        : "text-gray-500 hover:text-gray-800 hover:bg-gray-200/50 dark:text-gray-400 dark:hover:text-gray-300 dark:hover:bg-white/5"}
                `}
                            >
                                {isActive && (
                                    <span className="absolute inset-0 bg-white rounded-md shadow-sm animate-fade-in dark:bg-gray-700" />
                                )}
                                <span className="relative z-10 flex items-center gap-1.5">
                                    <span className="text-sm">{menu.icon}</span>
                                    <span>{menu.title}</span>
                                </span>
                            </button>
                        );
                    })}
                </div>

                {/* --- RIGHT: ACTIONS --- */}
                <div className="flex items-center gap-1 md:gap-2 shrink-0">

                    {/* Theme Toggle */}
                    <button
                        onClick={toggleTheme}
                        className="p-2 rounded-full text-gray-400 hover:bg-gray-100 hover:text-brand-600 transition-all active:scale-95 dark:hover:bg-white/5 dark:hover:text-brand-400"
                    >
                        {theme === 'dark' ? <FaSun size={18} /> : <FaMoon size={18} />}
                    </button>

                    {/* Settings Icon */}
                    <Link
                        to="/restaurant/settings/profile"
                        className="p-2 rounded-full text-gray-400 hover:bg-gray-100 hover:text-brand-600 transition-all active:scale-95 dark:hover:bg-white/5 dark:hover:text-brand-400"
                        title="Settings"
                    >
                        <FaCog size={18} />
                    </Link>

                    {/* Notification Bell */}
                    <button className="relative p-2 rounded-full text-gray-400 hover:bg-gray-100 hover:text-brand-600 transition-all active:scale-95 dark:hover:bg-white/5 dark:hover:text-brand-400">
                        <FaBell size={18} />
                        <span className="absolute top-1.5 right-2 h-2 w-2 bg-red-500 rounded-full ring-2 ring-white animate-pulse dark:ring-gray-900"></span>
                    </button>

                    <div className="h-6 w-px bg-gray-200 hidden md:block mx-1 dark:bg-gray-700"></div>

                    {/* Profile Dropdown */}
                    <div className="relative">
                        <button
                            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
                            className={`
                flex items-center gap-2 p-1 pr-2 rounded-full border transition-all duration-200
                ${isDropdownOpen
                                    ? "bg-brand-50 border-brand-200 ring-2 ring-brand-100 dark:bg-white/5 dark:border-brand-500/30 dark:ring-brand-500/20"
                                    : "bg-white border-transparent hover:bg-gray-50 hover:border-gray-200 dark:bg-transparent dark:hover:bg-white/5 dark:hover:border-white/10"
                                }
              `}
                        >
                            <img
                                src={`https://ui-avatars.com/api/?name=${currentUserName}&background=random&color=fff`}
                                alt="Profile"
                                className="w-8 h-8 rounded-full shadow-sm"
                            />
                            <div className="hidden lg:block text-left">
                                <p className="text-xs font-bold text-gray-700 leading-none mb-0.5 dark:text-gray-200">{currentUserName}</p>
                                <p className="text-[10px] font-semibold text-brand-500 uppercase leading-none dark:text-brand-400">Admin</p>
                            </div>
                            <FaChevronDown size={14} className={`text-gray-400 transition-transform duration-200 ml-1 ${isDropdownOpen ? "rotate-180" : ""}`} />
                        </button>

                        {isDropdownOpen && (
                            <div className="absolute right-0 top-full mt-2 w-56 bg-white rounded-xl shadow-xl border border-gray-100 overflow-hidden animate-slide-up origin-top-right z-50 dark:bg-gray-800 dark:border-gray-700">
                                <div className="px-4 py-3 border-b border-gray-50 bg-gray-50/50 dark:bg-white/5 dark:border-white/5">
                                    <p className="text-sm font-bold text-gray-700 dark:text-white">{currentUserName}</p>
                                    <p className="text-xs text-gray-500 truncate dark:text-gray-400">{currentUserEmail}</p>
                                </div>
                                <div className="p-1">
                                    <Link
                                        to="/restaurant/settings/profile"
                                        className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-gray-600 rounded-lg hover:bg-brand-50 hover:text-brand-600 transition-colors dark:text-gray-300 dark:hover:bg-white/5 dark:hover:text-brand-400"
                                        onClick={() => setIsDropdownOpen(false)}
                                    >
                                        <FaUser size={16} /> My Profile
                                    </Link>
                                    <button
                                        onClick={handleLogout}
                                        className="flex items-center gap-3 w-full px-3 py-2 text-sm font-medium text-red-500 rounded-lg hover:bg-red-50 transition-colors dark:hover:bg-red-500/10"
                                    >
                                        <FaSignOutAlt size={16} /> Logout
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </nav>
        </>
    );
}
