import React from "react";
import StatsCard from "../components/shared/StatsCard";
import { FaDollarSign, FaShoppingBag, FaUserFriends, FaRegClock } from "react-icons/fa";

export default function RestaurantDashboard() {

    return (
        <div className="flex flex-col gap-6">
            <header className="bg-white p-6 rounded-2xl shadow-theme-sm border border-gray-100 dark:bg-gray-800 dark:border-gray-700">
                <div className="flex items-center justify-between">
                    <div>
                        <h1 className="text-2xl font-bold text-gray-800 dark:text-white">Restaurant Dashboard</h1>
                        <p className="text-sm text-gray-500 mt-1 dark:text-gray-400">Welcome back, here's what's happening today.</p>
                    </div>
                    <div className="flex gap-3">
                        <span className="px-3 py-1 bg-green-50 text-green-600 rounded-lg text-xs font-bold uppercase tracking-wider border border-green-100 dark:bg-green-500/10 dark:text-green-400 dark:border-green-500/20">
                            Open for Business
                        </span>
                    </div>
                </div>
            </header>

            {/* Stats Cards */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <StatsCard title="Today's Sales" value="$1,245" icon={<FaDollarSign size={20} />} trend={12} color="green" delay={0} />
                <StatsCard title="Active Orders" value="12" icon={<FaShoppingBag size={20} />} trend={5} color="brand" delay={100} />
                <StatsCard title="Total Customers" value="84" icon={<FaUserFriends size={20} />} trend={-2} color="orange" delay={200} />
                <StatsCard title="Pending Reservations" value="6" icon={<FaRegClock size={20} />} trend={0} color="red" delay={300} />
            </div>

            <main className="flex-1 bg-white rounded-2xl shadow-theme-sm border border-gray-100 p-6 min-h-[400px] dark:bg-gray-800 dark:border-gray-700">
                <h3 className="text-lg font-bold text-gray-700 mb-4 dark:text-gray-200">Footer Overview</h3>
                <div className="flex items-center justify-center h-64 text-gray-400 bg-gray-50 rounded-xl border border-dashed border-gray-200 dark:bg-gray-900/50 dark:border-gray-700 dark:text-gray-600">
                    {/* <Tables/> will go here */}
                    Select "Table Management" from the menu to interact with the sidebar.
                </div>
            </main>
        </div>
    );
}
