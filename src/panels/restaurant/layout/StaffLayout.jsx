import React, { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../../contexts/AuthContext";
import { FaSignOutAlt, FaFire } from "react-icons/fa";
import Swal from "sweetalert2";

export default function StaffLayout() {
    const { logout, restaurantUser } = useAuth();
    const navigate = useNavigate();

    const handleLogout = () => {
        Swal.fire({
            title: 'Logout?',
            text: "Are you sure you want to end your shift?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, Logout'
        }).then((result) => {
            if (result.isConfirmed) {
                logout('staff');
                navigate('/staff-login');
            }
        });
    };

    return (
        <div className="flex h-screen bg-gray-100 dark:bg-gray-900 overflow-hidden font-sans">
            {/* Top Bar */}
            <div className="fixed top-0 left-0 right-0 h-16 bg-white dark:bg-gray-800 shadow-sm z-10 flex items-center justify-between px-4 lg:px-8">
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-brand-600 rounded-lg flex items-center justify-center text-white font-bold text-xl">
                        <FaFire />
                    </div>
                    <div>
                        <h1 className="font-bold text-gray-800 dark:text-white leading-tight">Kitchen Staff</h1>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{restaurantUser?.restaurantSlug || "Restaurant"}</p>
                    </div>
                </div>

                <div className="flex items-center gap-4">
                    <div className="hidden md:block text-right">
                        <p className="text-sm font-bold text-gray-700 dark:text-gray-300">{restaurantUser?.name || "Staff Member"}</p>
                        <p className="text-xs text-gray-500">{restaurantUser?.phone}</p>
                    </div>
                    <button
                        onClick={handleLogout}
                        className="p-2 text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                        title="Logout"
                    >
                        <FaSignOutAlt size={20} />
                    </button>
                </div>
            </div>

            {/* Main Content */}
            <main className="flex-1 mt-16 overflow-y-auto p-4 lg:p-6">
                <div className="max-w-[1920px] mx-auto">
                    <Outlet />
                </div>
            </main>
        </div>
    );
}
