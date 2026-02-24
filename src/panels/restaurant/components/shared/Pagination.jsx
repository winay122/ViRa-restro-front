import React from "react";
import Button from "../../../../components/ui/button/Button";
import { FaChevronLeft, FaChevronRight } from "react-icons/fa";

export default function Pagination({
    currentPage,
    totalPages,
    totalItems,
    limit,
    onPageChange,
    className = ""
}) {
    if (totalItems === 0) return null;

    const startItem = ((currentPage - 1) * limit) + 1;
    const endItem = Math.min(currentPage * limit, totalItems);

    return (
        <div className={`flex flex-col sm:flex-row justify-between items-center mt-6 px-2 gap-4 ${className}`}>
            <span className="text-sm text-gray-500 dark:text-gray-400">
                Showing {startItem} to {endItem} of {totalItems} items
            </span>
            <div className="flex gap-2">
                <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage <= 1}
                    onClick={() => onPageChange(currentPage - 1)}
                >
                    <FaChevronLeft className="mr-1" /> Previous
                </Button>
                <div className="flex items-center px-4 font-semibold text-gray-700 dark:text-white">
                    Page {currentPage} of {totalPages}
                </div>
                <Button
                    variant="outline"
                    size="sm"
                    disabled={currentPage >= totalPages}
                    onClick={() => onPageChange(currentPage + 1)}
                >
                    Next <FaChevronRight className="ml-1" />
                </Button>
            </div>
        </div>
    );
}
