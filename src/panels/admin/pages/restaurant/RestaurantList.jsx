import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { getAllRestaurants, updateRestaurantStatus, deleteRestaurant, updateRestaurantPassword } from "../../services/restaurantService";
import PageMeta from "../../../../components/common/PageMeta";
import PageBreadcrumb from "../../../../components/common/PageBreadcrumb";
import ComponentCard from "../../../../components/common/ComponentCard";
import Badge from "../../../../components/ui/badge/Badge";
import Button from "../../../../components/ui/button/Button";
import { FaEdit, FaTrash, FaEye, FaSearch, FaKey } from "react-icons/fa";
import Swal from "sweetalert2";
import Pagination from "../../../../components/common/Pagination";
import Input from "../../../../components/form/input/Input";
import Modal from "../../../../components/ui/modal/Modal";
import Label from "../../../../components/form/Label";
import { SWAL_SETTINGS } from "../../../../utils/Constants";

export default function RestaurantList() {
    const [restaurants, setRestaurants] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [meta, setMeta] = useState({ page: 1, limit: 10, total: 0, pages: 0 });

    // Filters
    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("ALL");
    const [debouncedSearch, setDebouncedSearch] = useState("");

    // Password Modal
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [selectedRestaurantId, setSelectedRestaurantId] = useState(null);
    const [passwordData, setPasswordData] = useState({ password: '', confirmPassword: '' });
    const [passwordLoading, setPasswordLoading] = useState(false);

    // Debounce search
    useEffect(() => {
        const timer = setTimeout(() => {
            setDebouncedSearch(search);
            setMeta(prev => ({ ...prev, page: 1 })); // Reset to page 1 on search
        }, 500);
        return () => clearTimeout(timer);
    }, [search]);

    const fetchRestaurants = async () => {
        setLoading(true);
        try {
            const params = {
                page: meta.page,
                limit: meta.limit,
                search: debouncedSearch,
                status: statusFilter
            };
            const response = await getAllRestaurants(params);

            if (response.data && response.meta) {
                setRestaurants(response.data);
                setMeta(response.meta);
            } else if (Array.isArray(response)) {
                setRestaurants(response);
                setMeta({ page: 1, limit: response.length, total: response.length, pages: 1 });
            } else if (response.restaurants) {
                setRestaurants(response.restaurants);
                setMeta(response.meta);
            }

            setError(null);
        } catch (err) {
            setError("Failed to load restaurants.");
            console.error(err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRestaurants();
    }, [meta.page, debouncedSearch, statusFilter]);

    const handlePageChange = (newPage) => {
        setMeta({ ...meta, page: newPage });
    };

    const handleStatusChange = async (id, currentStatus) => {
        const newStatus = currentStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";

        const result = await Swal.fire({
            title: `Change status to ${newStatus}?`,
            text: "User access will be affected immediately.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#3085d6',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, update it!'
        });

        if (result.isConfirmed) {
            try {
                await updateRestaurantStatus(id, newStatus);
                Swal.fire('Updated!', `Restaurant is now ${newStatus}.`, 'success');
                fetchRestaurants(); // Refresh
            } catch (error) {
                Swal.fire('Error', 'Failed to update status', 'error');
            }
        }
    };

    const handleDelete = async (id) => {
        const result = await Swal.fire({
            title: 'Are you sure?',
            text: "This will soft delete the restaurant. It can be restored by Admin.",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#d33',
            confirmButtonText: 'Yes, delete it!'
        });

        if (result.isConfirmed) {
            try {
                await deleteRestaurant(id);
                Swal.fire('Deleted!', 'Restaurant has been deleted.', 'success');
                fetchRestaurants();
            } catch (error) {
                Swal.fire('Error', 'Failed to delete restaurant', 'error');
            }
        }
    };

    const openPasswordModal = (id) => {
        setSelectedRestaurantId(id);
        setPasswordData({ password: '', confirmPassword: '' });
        setIsPasswordModalOpen(true);
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
    };

    const submitPasswordChange = async (e) => {
        e.preventDefault();
        if (passwordData.password !== passwordData.confirmPassword) {
            Swal.fire({
                title: 'Error',
                text: 'Passwords do not match',
                icon: 'error',
                ...SWAL_SETTINGS
            });
            return;
        }
        if (passwordData.password.length < 6) {
            Swal.fire({
                title: 'Error',
                text: 'Password must be at least 6 characters',
                icon: 'error',
                ...SWAL_SETTINGS
            });
            return;
        }

        setPasswordLoading(true);
        try {
            const response = await updateRestaurantPassword(selectedRestaurantId, passwordData.password);
            setIsPasswordModalOpen(false);
            setPasswordData({ password: '', confirmPassword: '' });
            await Swal.fire({
                title: 'Success',
                text: response.message || 'Password updated successfully',
                icon: 'success',
                ...SWAL_SETTINGS
            });
        } catch (error) {
            Swal.fire({
                title: 'Error',
                text: error.response?.data?.message || 'Failed to update password',
                icon: 'error',
                ...SWAL_SETTINGS
            });
        } finally {
            setPasswordLoading(false);
        }
    };

    return (
        <>
            <PageMeta title="Restaurant List | Admin" description="Manage all registered restaurants" />
            <PageBreadcrumb items={[{ title: "Restaurants", to: "/admin/restaurant/list" }]} />

            <ComponentCard title="Registered Restaurants">
                {/* Controls Header */}
                <div className="flex flex-col md:flex-row justify-between items-center mb-6 gap-4">
                    <div className="w-full md:w-1/3">
                        <div className="relative">
                            <input
                                name="search"
                                type="text"
                                placeholder="Search by name, email, slug..."
                                className="w-full rounded-lg border border-gray-300 bg-transparent py-2 pl-10 pr-4 text-gray-800 outline-none focus:border-brand-300 focus:ring-1 focus:ring-brand-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                            />
                            <FaSearch className="absolute left-3 top-3 text-gray-400" />
                        </div>
                    </div>

                    <div className="flex gap-4 items-center w-full md:w-auto">
                        <select
                            className="rounded-lg border border-gray-300 bg-transparent py-2 px-4 text-gray-800 outline-none focus:border-brand-300 focus:ring-1 focus:ring-brand-300 dark:border-gray-700 dark:bg-gray-900 dark:text-white"
                            value={statusFilter}
                            onChange={(e) => {
                                setStatusFilter(e.target.value);
                                setMeta({ ...meta, page: 1 });
                            }}
                        >
                            <option value="ALL">All Status</option>
                            <option value="ACTIVE">Active</option>
                            <option value="INACTIVE">Inactive</option>
                            <option value="SUSPENDED">Suspended</option>
                        </select>
                        <Link to="/admin/restaurant/add">
                            <Button variant="primary" size="sm">
                                + Add New
                            </Button>
                        </Link>
                    </div>
                </div>

                {/* Table */}
                <div className="overflow-x-auto rounded-lg border border-gray-200 dark:border-gray-700">
                    <table className="min-w-full divide-y divide-gray-200 dark:divide-gray-700 whitespace-nowrap">
                        <thead className="bg-gray-50 dark:bg-white/5">
                            <tr>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                                    Restaurant
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                                    Login Details
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                                    Status
                                </th>
                                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                                    Joined
                                </th>
                                <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider dark:text-gray-400">
                                    Actions
                                </th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200 dark:divide-gray-700">
                            {loading ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">Loading...</td>
                                </tr>
                            ) : error ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-4 text-center text-sm text-red-500">{error}</td>
                                </tr>
                            ) : restaurants.length === 0 ? (
                                <tr>
                                    <td colSpan="5" className="px-6 py-4 text-center text-sm text-gray-500">No restaurants found.</td>
                                </tr>
                            ) : (
                                restaurants.map((restaurant) => (
                                    <tr key={restaurant.id} className="hover:bg-gray-50 dark:hover:bg-white/5 transition-colors">
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="flex items-center">
                                                <div className="h-10 w-10 flex-shrink-0">
                                                    {restaurant.logo ? (
                                                        <img className="h-10 w-10 rounded-full object-cover" src={restaurant.logo} alt="" />
                                                    ) : (
                                                        <div className="h-10 w-10 rounded-full bg-brand-100 flex items-center justify-center text-brand-600 font-bold">
                                                            {restaurant.name.charAt(0)}
                                                        </div>
                                                    )}
                                                </div>
                                                <div className="ml-4">
                                                    <div className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {restaurant.name}
                                                    </div>
                                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                                        {restaurant.slug}
                                                    </div>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div className="text-sm text-gray-900 dark:text-white">
                                                {restaurant.users && restaurant.users.length > 0 ? restaurant.users[0].email : (restaurant.email || 'N/A')}
                                            </div>
                                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                                {restaurant.users && restaurant.users.length > 0 ? (restaurant.users[0].name || 'Owner') : 'No Owner'}
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap">
                                            <div onClick={() => handleStatusChange(restaurant.id, restaurant.status)} className="cursor-pointer">
                                                <Badge
                                                    variant="light"
                                                    color={
                                                        restaurant.status === "ACTIVE"
                                                            ? "success"
                                                            : restaurant.status === "INACTIVE"
                                                                ? "warning"
                                                                : "error"
                                                    }
                                                >
                                                    {restaurant.status}
                                                </Badge>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 dark:text-gray-400">
                                            {new Date(restaurant.createdAt).toLocaleDateString()}
                                        </td>
                                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                                            <div className="flex justify-end gap-2">
                                                <button
                                                    onClick={() => openPasswordModal(restaurant.id)}
                                                    className="text-gray-600 hover:text-gray-900 p-1.5 hover:bg-gray-50 rounded-lg transition-colors"
                                                    title="Change Password"
                                                >
                                                    <FaKey />
                                                </button>
                                                <Link to={`/admin/restaurant/view/${restaurant.id}`} className="text-gray-600 hover:text-gray-900 p-1.5 hover:bg-gray-50 rounded-lg transition-colors" title="View Details">
                                                    <FaEye />
                                                </Link>
                                                <Link to={`/admin/restaurant/edit/${restaurant.id}`} className="text-blue-600 hover:text-blue-900 p-1.5 hover:bg-blue-50 rounded-lg transition-colors" title="Edit">
                                                    <FaEdit />
                                                </Link>
                                                <button
                                                    onClick={() => handleDelete(restaurant.id)}
                                                    className="text-red-600 hover:text-red-900 p-1.5 hover:bg-red-50 rounded-lg transition-colors"
                                                    title="Delete"
                                                >
                                                    <FaTrash />
                                                </button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Pagination */}
                <div className="mt-4">
                    <Pagination
                        meta={meta}
                        onPageChange={handlePageChange}
                    />
                </div>
            </ComponentCard>

            {/* Change Password Modal */}
            <Modal
                isOpen={isPasswordModalOpen}
                onClose={() => setIsPasswordModalOpen(false)}
                title="Change Owner Password"
            >
                <form onSubmit={submitPasswordChange} className="space-y-4">
                    <div>
                        <Label htmlFor="password">New Password</Label>
                        <Input
                            id="password"
                            name="password"
                            type="password"
                            placeholder="Enter new password"
                            value={passwordData.password}
                            onChange={handlePasswordChange}
                            required
                        />
                    </div>
                    <div>
                        <Label htmlFor="confirmPassword">Confirm Password</Label>
                        <Input
                            id="confirmPassword"
                            name="confirmPassword"
                            type="password"
                            placeholder="Confirm new password"
                            value={passwordData.confirmPassword}
                            onChange={handlePasswordChange}
                            required
                        />
                    </div>
                    <div className="flex justify-end gap-3 mt-6">
                        <Button variant="outline" type="button" onClick={() => setIsPasswordModalOpen(false)}>
                            Cancel
                        </Button>
                        <Button variant="primary" type="submit" disabled={passwordLoading}>
                            {passwordLoading ? 'Updating...' : 'Update Password'}
                        </Button>
                    </div>
                </form>
            </Modal>
        </>
    );
}
