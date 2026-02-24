import React, { useState, useEffect } from "react";
import { useAuth } from "../../../../contexts/AuthContext";
import PageHeader from "../../components/shared/PageHeader";
import { FaChair, FaEdit, FaTrash, FaPlus, FaThList, FaThLarge, FaUserFriends, FaRegClock } from "react-icons/fa";
import { getTables, createTable, updateTable, deleteTable } from "../../services/tableService";
import Modal from "../../../../components/ui/modal/Modal";
import Input from "../../../../components/form/input/Input";
import Label from "../../../../components/form/Label";
import Button from "../../../../components/ui/button/Button";
import Swal from "sweetalert2";
import { SWAL_SETTINGS } from "../../../../utils/Constants";
import { useFormik } from "formik";
import * as Yup from "yup";

import QRCodeModal from "./QRCodeModal";
import { FaQrcode } from "react-icons/fa";

const TableList = () => {
    const [tables, setTables] = useState([]);
    const [loading, setLoading] = useState(true);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [editingTable, setEditingTable] = useState(null);
    const [viewMode, setViewMode] = useState('list'); // 'list' or 'floor'

    // QR Code Modal State
    const [qrTable, setQrTable] = useState(null);
    const [isQrModalOpen, setIsQrModalOpen] = useState(false);

    // Get Restaurant ID
    // Get Restaurant ID
    const { restaurantUser } = useAuth();
    const restaurantId = restaurantUser?.restaurantId || restaurantUser?.id; // Fallback if user IS the restaurant model

    useEffect(() => {
        fetchTables();
    }, []);

    // ... (fetchTables existing)

    const handleOpenQr = (table, e) => {
        e.stopPropagation();
        setQrTable(table);
        setIsQrModalOpen(true);
    };

    const fetchTables = async () => {
        try {
            setLoading(true);
            const response = await getTables();
            console.log("Tables fetched:", response);
            if (response.status === 'success') {
                setTables(response.data);
            }
        } catch (error) {
            console.error("Failed to fetch tables", error);
        } finally {
            setLoading(false);
        }
    };

    // Validation Schema
    const validationSchema = Yup.object({
        name: Yup.string()
            .required("Table Name is required")
            .min(2, "Name must be at least 2 characters")
            .max(20, "Name must be less than 20 characters"),
        capacity: Yup.number()
            .required("Capacity is required")
            .min(1, "Capacity must be at least 1")
            .max(20, "Capacity cannot exceed 20"),
        floor: Yup.string(),
        status: Yup.string().required("Status is required")
    });

    const formik = useFormik({
        initialValues: {
            name: "",
            capacity: 2,
            floor: "",
            status: "AVAILABLE"
        },
        validationSchema,
        onSubmit: async (values) => {
            setIsSubmitting(true);
            try {
                if (editingTable) {
                    await updateTable(editingTable.id, values);
                    Swal.fire({ title: 'Updated!', text: 'Table updated successfully', icon: 'success', ...SWAL_SETTINGS });
                } else {
                    await createTable(values);
                    Swal.fire({ title: 'Created!', text: 'Table created successfully', icon: 'success', ...SWAL_SETTINGS });
                }
                await fetchTables();
                handleCloseModal();
            } catch (error) {
                Swal.fire({ title: 'Error', text: error.message || 'Operation failed', icon: 'error', ...SWAL_SETTINGS });
            } finally {
                setIsSubmitting(false);
            }
        }
    });

    const handleOpenModal = (table = null) => {
        if (table) {
            setEditingTable(table);
            formik.setValues({
                name: table.name,
                capacity: table.capacity,
                floor: table.floor || "",
                status: table.status
            });
        } else {
            setEditingTable(null);
            formik.resetForm();
            formik.setFieldValue("status", "AVAILABLE"); // Ensure default
            formik.setFieldValue("capacity", 2);
        }
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingTable(null);
        formik.resetForm();
    };

    const handleDelete = async (id, e) => {
        e.stopPropagation(); // Prevent triggering row click
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "You won't be able to revert this!",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                await deleteTable(id);
                Swal.fire({ title: 'Deleted!', text: 'Table has been deleted.', icon: 'success', ...SWAL_SETTINGS });
                fetchTables();
            } catch (error) {
                Swal.fire({ title: 'Error', text: 'Failed to delete table', icon: 'error', ...SWAL_SETTINGS });
            }
        }
    };

    // Status Colors for Floor Plan
    const floorPlanColors = {
        "AVAILABLE": "bg-white border-gray-200 text-gray-500 hover:border-brand-500 hover:shadow-md dark:bg-gray-800 dark:border-gray-700",
        "OCCUPIED": "bg-red-50 border-red-200 text-red-600 dark:bg-red-900/20 dark:border-red-800",
        "RESERVED": "bg-orange-50 border-orange-200 text-orange-600 dark:bg-orange-900/20 dark:border-orange-800",
        "BILLING": "bg-blue-50 border-blue-200 text-blue-600 dark:bg-blue-900/20 dark:border-blue-800",
    };

    // Status Badge for List View
    const getStatusBadge = (status) => {
        switch (status) {
            case 'AVAILABLE': return 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400';
            case 'OCCUPIED': return 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400';
            case 'RESERVED': return 'bg-orange-100 text-orange-800 dark:bg-orange-900/30 dark:text-orange-400';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div>
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
                <PageHeader
                    title="Table Management"
                    subtitle="Manage your restaurant tables and layout."
                    icon={<FaChair />}
                />
                <div className="flex items-center gap-3">
                    {/* View Toggle */}
                    <div className="flex bg-gray-100 dark:bg-gray-800 p-1 rounded-lg">
                        <button
                            onClick={() => setViewMode('list')}
                            className={`p-2 rounded-md transition-all ${viewMode === 'list' ? 'bg-white dark:bg-gray-700 shadow-sm text-brand-600' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}
                            title="List View"
                        >
                            <FaThList />
                        </button>
                        <button
                            onClick={() => setViewMode('floor')}
                            className={`p-2 rounded-md transition-all ${viewMode === 'floor' ? 'bg-white dark:bg-gray-700 shadow-sm text-brand-600' : 'text-gray-500 hover:text-gray-700 dark:text-gray-400'}`}
                            title="Floor Plan View"
                        >
                            <FaThLarge />
                        </button>
                    </div>
                    <Button onClick={() => handleOpenModal()}>
                        <FaPlus className="mr-2" /> Add Table
                    </Button>
                </div>
            </div>

            {/* Content Area */}
            {loading ? (
                <div className="text-center py-10 text-gray-500">Loading tables...</div>
            ) : tables.length === 0 ? (
                <div className="text-center py-10 text-gray-500 bg-gray-50 dark:bg-gray-800 rounded-xl border border-dashed border-gray-300 dark:border-gray-700">
                    <p>No tables found. Add one to get started!</p>
                </div>
            ) : (
                <>
                    {/* FLOOR PLAN VIEW */}
                    {viewMode === 'floor' && (
                        <div>
                            {/* Legend */}
                            <div className="flex flex-wrap gap-4 mb-6">
                                {Object.keys(floorPlanColors).map(status => (
                                    <div key={status} className="flex items-center gap-2">
                                        <span className={`w-3 h-3 rounded-full ${status === 'AVAILABLE' ? 'bg-gray-300' : status === 'OCCUPIED' ? 'bg-red-500' : status === 'RESERVED' ? 'bg-orange-400' : 'bg-blue-500'}`}></span>
                                        <span className="text-sm text-gray-600 dark:text-gray-400 capitalize">{status.toLowerCase()}</span>
                                    </div>
                                ))}
                            </div>

                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-4">
                                {tables.map(table => (
                                    <div
                                        key={table.id}
                                        className={`
                                            relative h-32 rounded-2xl border-2 flex flex-col items-center justify-center cursor-pointer transition-all duration-200
                                            ${floorPlanColors[table.status] || floorPlanColors['AVAILABLE']}
                                        `}
                                        onClick={() => handleOpenModal(table)}
                                    >
                                        <span className="text-lg font-bold mb-1">{table.name}</span>

                                        <div className="flex items-center gap-1 text-xs font-semibold opacity-80">
                                            <FaUserFriends /> <span>{table.capacity}</span>
                                        </div>

                                        <span className="absolute bottom-3 text-[10px] font-bold uppercase tracking-wider opacity-60">
                                            {table.status}
                                        </span>

                                        <button
                                            onClick={(e) => handleOpenQr(table, e)}
                                            className="absolute top-2 right-2 p-1.5 bg-white/80 rounded-full hover:bg-white shadow-sm text-gray-700 hover:text-black transition-all opacity-0 group-hover:opacity-100"
                                            title="View QR Code"
                                        >
                                            <FaQrcode size={12} />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* LIST VIEW */}
                    {viewMode === 'list' && (
                        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                            {tables.map(table => (
                                <div key={table.id} className="bg-white dark:bg-gray-800 rounded-xl shadow-sm border border-gray-100 dark:border-gray-700 p-5 hover:shadow-md transition-shadow">
                                    <div className="flex justify-between items-start mb-4">
                                        <div>
                                            <h3 className="font-bold text-lg text-gray-900 dark:text-white">{table.name}</h3>
                                            <p className="text-sm text-gray-500">{table.floor || 'Main Floor'}</p>
                                        </div>
                                        <span className={`px-2.5 py-1 rounded-full text-xs font-semibold ${getStatusBadge(table.status)}`}>
                                            {table.status}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400 mb-4">
                                        <span className="font-medium">Capacity:</span> {table.capacity} Persons
                                    </div>

                                    <div className="flex gap-2 pt-3 border-t border-gray-100 dark:border-gray-700">
                                        <button
                                            onClick={(e) => handleOpenQr(table, e)}
                                            className="flex-1 py-1.5 text-center text-sm font-medium text-gray-600 hover:bg-gray-50 dark:hover:bg-gray-900/20 rounded-lg transition-colors border border-gray-100"
                                        >
                                            <FaQrcode className="inline mr-1" /> QR
                                        </button>
                                        <button
                                            onClick={() => handleOpenModal(table)}
                                            className="flex-1 py-1.5 text-center text-sm font-medium text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-lg transition-colors"
                                        >
                                            <FaEdit className="inline mr-1" /> Edit
                                        </button>
                                        <button
                                            onClick={(e) => handleDelete(table.id, e)}
                                            className="flex-1 py-1.5 text-center text-sm font-medium text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                                        >
                                            <FaTrash className="inline mr-1" /> Delete
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </>
            )}

            {/* Add/Edit Modal */}
            <Modal
                isOpen={isModalOpen}
                onClose={handleCloseModal}
                title={editingTable ? "Edit Table" : "Add New Table"}
            >
                <form onSubmit={formik.handleSubmit} className="space-y-4">
                    <div>
                        <Label htmlFor="name">Table Name/Number <span className="text-red-500">*</span></Label>
                        <Input
                            id="name"
                            name="name"
                            placeholder="e.g. T-1, VIP-1"
                            value={formik.values.name}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                            error={formik.touched.name && Boolean(formik.errors.name)}
                            hint={formik.touched.name && formik.errors.name}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <Label htmlFor="capacity">Capacity <span className="text-red-500">*</span></Label>
                            <Input
                                id="capacity"
                                name="capacity"
                                type="number"
                                min="1"
                                value={formik.values.capacity}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                error={formik.touched.capacity && Boolean(formik.errors.capacity)}
                                hint={formik.touched.capacity && formik.errors.capacity}
                            />
                        </div>
                        <div>
                            <Label htmlFor="floor">Floor / Area</Label>
                            <Input
                                id="floor"
                                name="floor"
                                placeholder="e.g. Ground"
                                value={formik.values.floor}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                error={formik.touched.floor && Boolean(formik.errors.floor)}
                                hint={formik.touched.floor && formik.errors.floor}
                            />
                        </div>
                    </div>

                    <div>
                        <Label htmlFor="status">Status <span className="text-red-500">*</span></Label>
                        <select
                            id="status"
                            name="status"
                            className="w-full rounded-lg border border-gray-300 bg-transparent py-2 px-4 text-gray-800 outline-none focus:border-brand-300 focus:ring-1 focus:ring-brand-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                            value={formik.values.status}
                            onChange={formik.handleChange}
                            onBlur={formik.handleBlur}
                        >
                            <option value="AVAILABLE">Available</option>
                            <option value="OCCUPIED">Occupied</option>
                            <option value="RESERVED">Reserved</option>
                        </select>
                        {formik.touched.status && formik.errors.status && (
                            <p className="mt-1 text-sm text-red-500">{formik.errors.status}</p>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 mt-6">
                        <Button variant="outline" type="button" onClick={handleCloseModal}>
                            Cancel
                        </Button>
                        <Button variant="primary" type="submit" disabled={isSubmitting}>
                            {isSubmitting ? (editingTable ? 'Updating...' : 'Creating...') : (editingTable ? 'Update Table' : 'Create Table')}
                        </Button>
                    </div>
                </form>
            </Modal>

            <QRCodeModal
                isOpen={isQrModalOpen}
                onClose={() => setIsQrModalOpen(false)}
                table={qrTable}
                restaurantId={restaurantId}
            />
        </div>
    );
};

export default TableList;
