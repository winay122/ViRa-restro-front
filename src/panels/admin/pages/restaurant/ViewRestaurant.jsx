import React, { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getRestaurantById, updateRestaurantPassword } from '../../services/restaurantService';
import PageMeta from '../../../../components/common/PageMeta';
import PageBreadcrumb from '../../../../components/common/PageBreadcrumb';
import ComponentCard from '../../../../components/common/ComponentCard';
import Badge from '../../../../components/ui/badge/Badge';
import Button from '../../../../components/ui/button/Button';
import Modal from '../../../../components/ui/modal/Modal';
import Label from '../../../../components/form/Label';
import Input from '../../../../components/form/input/Input';
import Swal from 'sweetalert2';
import { SWAL_SETTINGS } from '../../../../utils/Constants';

const ViewRestaurant = () => {
    const { id } = useParams();
    const [restaurant, setRestaurant] = useState(null);
    const [loading, setLoading] = useState(true);

    // Password Modal State
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [passwordData, setPasswordData] = useState({ password: '', confirmPassword: '' });
    const [passwordLoading, setPasswordLoading] = useState(false);

    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const response = await getRestaurantById(id);
                if (response.success) {
                    setRestaurant(response.data);
                }
            } catch (error) {
                console.error("Failed to fetch restaurant details", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id]);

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
            const response = await updateRestaurantPassword(id, passwordData.password);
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

    if (loading) return <div>Loading...</div>;
    if (!restaurant) return <div>Restaurant not found</div>;

    return (
        <>
            <PageMeta title={`View ${restaurant.name} | Admin`} description="Restaurant Details" />
            <PageBreadcrumb
                items={[
                    { title: "Restaurants", to: "/admin/restaurant/list" },
                    { title: restaurant.name, to: `/admin/restaurant/view/${id}` },
                ]}
            />

            <ComponentCard title="Restaurant Details">
                <div className="flex flex-col md:flex-row gap-8">
                    {/* Images */}
                    <div className="w-full md:w-1/3 flex flex-col gap-4">
                        <div className="border rounded-xl p-4 text-center bg-gray-50 dark:bg-gray-800">
                            <h3 className="text-sm font-medium text-gray-500 mb-2">Logo</h3>
                            {restaurant.logo ? (
                                <img src={restaurant.logo} alt="Logo" className="h-32 w-32 mx-auto rounded-full object-cover border-4 border-white shadow-sm" />
                            ) : (
                                <div className="h-32 w-32 mx-auto rounded-full bg-gray-200 flex items-center justify-center text-xl font-bold text-gray-500">
                                    {restaurant.name.charAt(0)}
                                </div>
                            )}
                        </div>
                        {restaurant.coverImage && (
                            <div className="border rounded-xl overflow-hidden shadow-sm">
                                <h3 className="text-sm font-medium text-gray-500 p-2 bg-gray-50 dark:bg-gray-800 border-b">Cover Image</h3>
                                <img src={restaurant.coverImage} alt="Cover" className="w-full h-48 object-cover" />
                            </div>
                        )}
                    </div>

                    {/* Info */}
                    <div className="w-full md:w-2/3 space-y-6">
                        <div className="flex justify-between items-start">
                            <div>
                                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">{restaurant.name}</h2>
                                <p className="text-sm text-gray-500 mt-1">{restaurant.slug}</p>
                            </div>
                            <div className="flex gap-2">
                                <Button variant="outline" size="sm" onClick={() => setIsPasswordModalOpen(true)}>
                                    Change Password
                                </Button>
                                <Badge variant="light" color={restaurant.status === 'ACTIVE' ? 'success' : 'warning'}>
                                    {restaurant.status}
                                </Badge>
                            </div>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                            <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-lg">
                                <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">Contact Info</h3>
                                <div className="space-y-2 text-sm">
                                    <p><span className="text-gray-500 w-32 inline-block">Public Email:</span> <span className="font-medium text-gray-900 dark:text-white">{restaurant.email || 'N/A'}</span></p>
                                    <p><span className="text-gray-500 w-32 inline-block">Phone:</span> <span className="font-medium text-gray-900 dark:text-white">{restaurant.phone || 'N/A'}</span></p>
                                    <p><span className="text-gray-500 w-32 inline-block">Address:</span> <span className="font-medium text-gray-900 dark:text-white">{restaurant.address || 'N/A'}</span></p>
                                </div>
                            </div>

                            <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-lg">
                                <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">Owner / Login Details</h3>
                                <div className="space-y-2 text-sm">
                                    {restaurant.users && restaurant.users.length > 0 ? (
                                        <>
                                            <p><span className="text-gray-500 w-32 inline-block">Owner Name:</span> <span className="font-medium text-gray-900 dark:text-white">{restaurant.users[0].name}</span></p>
                                            <p><span className="text-gray-500 w-32 inline-block">Login Email:</span> <span className="font-medium text-gray-900 dark:text-white">{restaurant.users[0].email}</span></p>
                                            <p><span className="text-gray-500 w-32 inline-block">Role:</span> <span className="font-medium text-gray-900 dark:text-white">{restaurant.users[0].role}</span></p>
                                        </>
                                    ) : (
                                        <p className="text-gray-500 italic">No owner account linked.</p>
                                    )}
                                </div>
                            </div>

                            <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-lg">
                                <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">System Info</h3>
                                <div className="space-y-2 text-sm">
                                    <p><span className="text-gray-500 w-32 inline-block">ID:</span> <span className="font-mono text-xs text-gray-600 dark:text-gray-400">{restaurant.id}</span></p>
                                    <p><span className="text-gray-500 w-32 inline-block">Created At:</span> <span className="font-medium text-gray-900 dark:text-white">{new Date(restaurant.createdAt).toLocaleString()}</span></p>
                                    <p><span className="text-gray-500 w-32 inline-block">Last Update:</span> <span className="font-medium text-gray-900 dark:text-white">{new Date(restaurant.updatedAt).toLocaleString()}</span></p>
                                </div>
                            </div>

                            <div className="p-4 bg-gray-50 dark:bg-white/5 rounded-lg">
                                <h3 className="text-xs uppercase tracking-wider text-gray-500 font-semibold mb-3">Customization</h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex items-center gap-2">
                                        <span className="text-gray-500 w-32">Theme Color:</span>
                                        <div className="w-6 h-6 rounded-full border border-gray-200" style={{ backgroundColor: restaurant.primaryColor }}></div>
                                        <span className="text-gray-900 dark:text-white font-mono">{restaurant.primaryColor}</span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-gray-700">
                            <Link to={`/admin/restaurant/edit/${restaurant.id}`}>
                                <Button variant="primary">Edit Restaurant</Button>
                            </Link>
                        </div>
                    </div>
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
};

export default ViewRestaurant;
