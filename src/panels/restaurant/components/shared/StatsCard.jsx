import React from "react";

export default function StatsCard({ title, value, icon, trend, color = "brand", delay = 0 }) {
    const colorStyles = {
        brand: "bg-brand-50 text-brand-600 dark:bg-brand-500/10 dark:text-brand-400",
        green: "bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400",
        orange: "bg-orange-50 text-orange-600 dark:bg-orange-500/10 dark:text-orange-400",
        red: "bg-red-50 text-red-600 dark:bg-red-500/10 dark:text-red-400",
    };

    return (
        <div
            className="bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-md transition-all duration-300 hover:-translate-y-1 dark:bg-gray-800 dark:border-gray-700 group"
            style={{ animationDelay: `${delay}ms` }}
        >
            <div className="flex items-start justify-between">
                <div>
                    <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{title}</p>
                    <h3 className="text-2xl font-bold text-gray-800 dark:text-white">{value}</h3>

                    {trend && (
                        <div className="flex items-center gap-1 mt-2 text-xs font-semibold">
                            <span className={trend > 0 ? "text-green-500" : "text-red-500"}>
                                {trend > 0 ? "+" : ""}{trend}%
                            </span>
                            <span className="text-gray-400">vs last month</span>
                        </div>
                    )}
                </div>

                <div className={`p-3 rounded-xl ${colorStyles[color]} transition-colors group-hover:scale-110 duration-300`}>
                    {icon}
                </div>
            </div>
        </div>
    );
}
