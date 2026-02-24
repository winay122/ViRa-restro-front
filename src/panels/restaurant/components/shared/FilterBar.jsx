import React from "react";
import { FaSearch, FaFilter } from "react-icons/fa";
import Button from "../../../../components/ui/button/Button";

export default function FilterBar({
    search,
    onSearchChange,
    placeholder = "Search...",
    onReset,
    showReset = false,
    children,
    className = ""
}) {
    return (
        <div className={`bg-white dark:bg-gray-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 mb-6 flex flex-col md:flex-row gap-4 items-center ${className}`}>
            <div className="relative flex-1 w-full">
                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                <input
                    type="text"
                    placeholder={placeholder}
                    value={search}
                    onChange={(e) => onSearchChange(e.target.value)}
                    className="w-full pl-10 pr-4 py-2.5 rounded-lg border border-gray-200 dark:border-gray-700 bg-transparent outline-none focus:border-brand-500 text-sm dark:text-white transition-colors"
                />
            </div>

            <div className="flex flex-wrap gap-2 w-full md:w-auto items-center">
                {children}

                {showReset && onReset && (
                    <Button variant="ghost" onClick={onReset} className="text-gray-500 hover:text-red-500 whitespace-nowrap">
                        Reset Filters
                    </Button>
                )}
            </div>
        </div>
    );
}
