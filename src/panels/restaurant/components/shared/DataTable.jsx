import React from "react";
import { FaEdit, FaTrash, FaEye } from "react-icons/fa";
import Button from "../../../../components/ui/button/Button";

export default function DataTable({
    columns,
    data,
    onEdit,
    onDelete,
    onView,
    keyField = "id",
    actionsWidth = "120px",
    pagination,
    loading,
    emptyMessage
}) {
    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center py-12 bg-white rounded-2xl border border-gray-100 dark:bg-gray-800 dark:border-gray-700">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500 mb-4"></div>
                <p className="text-gray-400 text-sm">Loading data...</p>
            </div>
        );
    }

    if (!data || data.length === 0) {
        return (
            <div className="flex flex-col items-center justify-center py-12 bg-white rounded-2xl border border-dashed border-gray-200 dark:bg-gray-800 dark:border-gray-700">
                <div className="w-16 h-16 bg-gray-50 rounded-full flex items-center justify-center mb-4 dark:bg-gray-700">
                    <span className="text-2xl text-gray-300 dark:text-gray-500">?</span>
                </div>
                <h3 className="text-lg font-bold text-gray-700 dark:text-white">No items found</h3>
                <p className="text-gray-400 text-sm">{emptyMessage || "Get started by creating a new item."}</p>
            </div>
        );
    }

    return (
        <div className="overflow-hidden bg-white rounded-2xl shadow-theme-sm border border-gray-100 dark:bg-gray-800 dark:border-gray-700">
            <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                    <thead>
                        <tr className="bg-gray-50/50 border-b border-gray-100 dark:bg-white/5 dark:border-gray-700">
                            {columns.map((col, idx) => (
                                <th key={idx} className="p-4 text-xs font-bold text-gray-500 uppercase tracking-wider dark:text-gray-400">
                                    {col.header}
                                </th>
                            ))}
                            {(onEdit || onDelete || onView) && (
                                <th
                                    className="p-4 text-right text-xs font-bold text-gray-500 uppercase tracking-wider dark:text-gray-400"
                                    style={{ width: actionsWidth }}
                                >
                                    Actions
                                </th>
                            )}
                        </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                        {data.map((row, rowIdx) => (
                            <tr
                                key={row[keyField] || rowIdx}
                                className="group hover:bg-gray-50/80 transition-colors duration-200 dark:hover:bg-white/5"
                            >
                                {columns.map((col, colIdx) => (
                                    <td key={colIdx} className="p-4 text-sm text-gray-700 dark:text-gray-300 align-middle">
                                        {col.render ? col.render(row) : row[col.accessor]}
                                    </td>
                                ))}

                                {(onEdit || onDelete || onView) && (
                                    <td className="p-4 text-right align-middle">
                                        <div className="flex items-center justify-end gap-2 opacity-80 group-hover:opacity-100 transition-opacity">
                                            {onView && (
                                                <button
                                                    onClick={() => onView(row)}
                                                    className="p-2 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors dark:hover:bg-blue-500/10 dark:hover:text-blue-400"
                                                    title="View Details"
                                                >
                                                    <FaEye />
                                                </button>
                                            )}

                                            {onEdit && (
                                                <button
                                                    onClick={() => onEdit(row)}
                                                    className="p-2 text-gray-400 hover:text-brand-600 hover:bg-brand-50 rounded-lg transition-colors dark:hover:bg-brand-500/10 dark:hover:text-brand-400"
                                                    title="Edit"
                                                >
                                                    <FaEdit />
                                                </button>
                                            )}

                                            {onDelete && (
                                                <button
                                                    onClick={() => onDelete(row)}
                                                    className="p-2 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors dark:hover:bg-red-500/10"
                                                    title="Delete"
                                                >
                                                    <FaTrash />
                                                </button>
                                            )}
                                        </div>
                                    </td>
                                )}
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Pagination Footer */}
            {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-between p-4 border-t border-gray-100 dark:border-gray-700">
                    <button
                        onClick={() => pagination.onPageChange(Math.max(1, pagination.currentPage - 1))}
                        disabled={pagination.currentPage === 1}
                        className="px-3 py-1 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600"
                    >
                        Previous
                    </button>
                    <span className="text-sm text-gray-600 dark:text-gray-400">
                        Page <span className="font-bold">{pagination.currentPage}</span> of <span className="font-bold">{pagination.totalPages}</span>
                    </span>
                    <button
                        onClick={() => pagination.onPageChange(Math.min(pagination.totalPages, pagination.currentPage + 1))}
                        disabled={pagination.currentPage === pagination.totalPages}
                        className="px-3 py-1 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed dark:bg-gray-700 dark:text-gray-300 dark:border-gray-600"
                    >
                        Next
                    </button>
                </div>
            )}
        </div>
    );
}
