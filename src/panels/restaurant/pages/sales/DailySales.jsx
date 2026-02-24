import React from "react";
import PageHeader from "../../components/shared/PageHeader";
import StatsCard from "../../components/shared/StatsCard";
import { FaChartLine, FaDollarSign, FaShoppingBag, FaUserFriends } from "react-icons/fa";

export default function DailySales() {
    return (
        <div>
            <PageHeader title="Daily Sales Report" subtitle="Financial performance for today." icon={<FaChartLine />} />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
                <StatsCard title="Total Revenue" value="$1,245.00" icon={<FaDollarSign size={20} />} trend={12} color="green" />
                <StatsCard title="Total Orders" value="45" icon={<FaShoppingBag size={20} />} trend={5} color="brand" />
                <StatsCard title="Dining Guests" value="112" icon={<FaUserFriends size={20} />} trend={-2} color="orange" />
                <StatsCard title="Avg. Order Value" value="$27.60" icon={<FaChartLine size={20} />} trend={8} color="brand" />
            </div>

            <div className="bg-white p-8 rounded-2xl shadow-theme-sm border border-gray-100 min-h-[400px] flex items-center justify-center dark:bg-gray-800 dark:border-gray-700">
                <div className="text-center">
                    <div className="text-gray-300 dark:text-gray-600 mb-4">
                        <FaChartLine size={64} className="mx-auto" />
                    </div>
                    <h3 className="text-xl font-bold text-gray-400">Sales Chart Visualization</h3>
                    <p className="text-gray-400 text-sm mt-2">Integrating Recharts or Chart.js here later.</p>
                </div>
            </div>
        </div>
    );
}
