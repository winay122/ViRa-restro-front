import React, { useState, useEffect } from "react";
import PageHeader from "../../components/shared/PageHeader";
import { FaCog, FaUser, FaLock, FaMoneyBillWave, FaSave, FaCamera, FaUserPlus, FaUsers, FaEdit } from "react-icons/fa";
import Button from "../../../../components/ui/button/Button";
import { useAuth } from "../../../../contexts/AuthContext";
import { getRestaurant, updateRestaurant as updateRestaurantApi, updateRestaurantPassword, createStaff, getStaff, updateStaff } from "../../services/restaurantService";
import Swal from "sweetalert2";

export default function Settings() {
    const { restaurantUser, updateUser } = useAuth();
    const [activeTab, setActiveTab] = useState("profile");
    const [loading, setLoading] = useState(false);
    const [saving, setSaving] = useState(false);

    const restaurantId = restaurantUser?.restaurantId || restaurantUser?.id;

    // Login Code
    const [loginCode, setLoginCode] = useState("");

    // Staff State
    const [staffList, setStaffList] = useState([]);
    const [isAddingStaff, setIsAddingStaff] = useState(false);
    const [editingStaffId, setEditingStaffId] = useState(null);
    const [newStaff, setNewStaff] = useState({ name: "", pin: "", phone: "" });

    // Form States
    const [formData, setFormData] = useState({
        name: "",
        phone: "",
        email: "",
        address: "",
        primaryColor: "#000000",
        taxRate: 0,
        currency: "USD",
        logo: null,
        coverImage: null,
        paymentQrImage: null,
        upiId: ""
    });

    const [ownerData, setOwnerData] = useState({
        name: "",
        email: ""
    });

    const [files, setFiles] = useState({
        logo: null,
        coverImage: null,
        paymentQrImage: null
    });

    const [passwordData, setPasswordData] = useState({
        oldPassword: "",
        newPassword: "",
        confirmPassword: ""
    });

    // Fetch Data
    useEffect(() => {
        if (restaurantId) {
            fetchSettings();
        }
    }, [restaurantId]);

    const fetchSettings = async () => {
        setLoading(true);
        try {
            const data = await getRestaurant(restaurantId);
            setStartSettings(data);

            // Extract Owner (User) Details
            const owner = data.users?.find(u => u.role === 'restaurant') || data.users?.[0];
            setOwnerData({
                name: owner?.name || "N/A",
                email: owner?.email || "N/A"
            });

            // Populate Staff List directly from restaurant data if available
            if (data.users && Array.isArray(data.users)) {
                const staff = data.users.filter(u => u.role === 'staff');
                setStaffList(staff);
            } else {
                // Fallback to separate fetch
                fetchStaffList();
            }

        } catch (error) {
            console.error(error);
            Swal.fire("Error", "Failed to load settings", "error");
        } finally {
            setLoading(false);
        }
    };

    const setStartSettings = (data) => {
        setFormData({
            name: data.name || "",
            phone: data.phone || "",
            email: data.email || "",
            address: data.address || "",
            primaryColor: data.primaryColor || "#000000",
            taxRate: Number(data.taxRate || 0),
            currency: data.currency || "USD",
            logo: data.logo, // URL
            coverImage: data.coverImage, // URL
            paymentQrImage: data.paymentQrImage, // URL
            upiId: data.upiId || ""
        });
        setLoginCode(data.loginCode || "Generating...");
    };

    const fetchStaffList = async () => {
        try {
            console.log("Fetching staff for restaurant:", restaurantId);
            const res = await getStaff(restaurantId);
            console.log("Staff fetch response:", res);
            // Check structure
            if (Array.isArray(res)) {
                setStaffList(res);
            } else if (res && Array.isArray(res.data)) {
                setStaffList(res.data);
            } else {
                console.warn("Unexpected staff response format:", res);
                setStaffList([]);
            }
        } catch (err) {
            console.error("Failed to fetch staff", err);
        }
    };

    const handleAddStaff = async () => {
        if (!newStaff.name || !newStaff.phone) {
            return Swal.fire("Error", "Name and Mobile Number are required", "error");
        }
        if (!editingStaffId && (!newStaff.pin || newStaff.pin.length < 4)) {
            return Swal.fire("Error", "PIN is required and must be at least 4 digits", "error");
        }
        if (newStaff.phone.length < 10) {
            return Swal.fire("Error", "Please enter a valid mobile number", "error");
        }

        setSaving(true);
        try {
            if (editingStaffId) {
                // Update existing staff
                await updateStaff(restaurantId, editingStaffId, newStaff);
                Swal.fire("Success", "Staff member updated successfully", "success");
            } else {
                // Create new staff
                await createStaff(restaurantId, newStaff);
                Swal.fire("Success", "Staff member added successfully", "success");
            }

            setNewStaff({ name: "", pin: "", phone: "" });
            setIsAddingStaff(false);
            setEditingStaffId(null);

            // Refetch staff list to ensure we have the latest data
            await fetchStaffList();

        } catch (error) {
            Swal.fire("Error", error.response?.data?.message || "Failed to save staff", "error");
        } finally {
            setSaving(false);
        }
    };

    const startEditStaff = (staff) => {
        setNewStaff({
            name: staff.name,
            phone: staff.phone || "",
            pin: "" // Leave PIN blank unless changing
        });
        setEditingStaffId(staff.id);
        setIsAddingStaff(true);
    };

    const cancelEdit = () => {
        setIsAddingStaff(false);
        setEditingStaffId(null);
        setNewStaff({ name: "", pin: "", phone: "" });
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleFileChange = (e) => {
        const { name, files: selectedFiles } = e.target;
        if (selectedFiles && selectedFiles[0]) {
            setFiles(prev => ({ ...prev, [name]: selectedFiles[0] }));
            // Preview
            const reader = new FileReader();
            reader.onload = (ev) => {
                setFormData(prev => ({ ...prev, [name]: ev.target.result }));
            };
            reader.readAsDataURL(selectedFiles[0]);
        }
    };

    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
    };

    const saveProfile = async () => {
        setSaving(true);
        try {
            const data = new FormData();
            data.append("name", formData.name);
            data.append("phone", formData.phone);
            data.append("email", formData.email);
            data.append("address", formData.address);
            data.append("primaryColor", formData.primaryColor || "#000000");

            if (activeTab === "finance") {
                data.append("taxRate", formData.taxRate);
                data.append("currency", formData.currency);
                data.append("upiId", formData.upiId || "");
            }

            if (files.logo) data.append("logo", files.logo);
            if (files.coverImage) data.append("coverImage", files.coverImage);
            if (files.paymentQrImage) data.append("paymentQrImage", files.paymentQrImage);

            await updateRestaurantApi(restaurantId, data);

            // Update Local Storage for globally accessible symbol if Finance tab
            if (activeTab === "finance") {
                const currencyCode = formData.currency.toUpperCase();
                let symbol = "$";
                if (currencyCode === "INR") symbol = "₹";
                else if (currencyCode === "EUR") symbol = "€";
                else if (currencyCode === "GBP") symbol = "£";

                localStorage.setItem('vira_currency_symbol', symbol);

                // Dispatch event to update components immediately
                window.dispatchEvent(new Event('storage'));
            }

            Swal.fire("Success", "Settings updated successfully", "success");

            // Update Auth Context to reflect changes immediately (e.g. brand color)
            if (activeTab === "profile" || activeTab === "finance") {
                updateUser({
                    ...restaurantUser,
                    name: formData.name,
                    logo: files.logo ? URL.createObjectURL(files.logo) : formData.logo, // optimistic update
                    primaryColor: formData.primaryColor
                }, "restaurant");
            }
        } catch (error) {
            console.error(error);
            Swal.fire("Error", error.response?.data?.message || "Failed to update settings", "error");
        } finally {
            setSaving(false);
        }
    };

    const savePassword = async () => {
        if (passwordData.newPassword !== passwordData.confirmPassword) {
            return Swal.fire("Error", "Passwords do not match", "error");
        }
        if (passwordData.newPassword.length < 6) {
            return Swal.fire("Error", "Password must be at least 6 characters", "error");
        }

        setSaving(true);
        try {
            await updateRestaurantPassword(restaurantId, passwordData.oldPassword, passwordData.newPassword);
            Swal.fire("Success", "Password changed successfully", "success");
            setPasswordData({ oldPassword: "", newPassword: "", confirmPassword: "" });
        } catch (error) {
            console.error(error);
            Swal.fire("Error", error.response?.data?.message || "Failed to change password", "error");
        } finally {
            setSaving(false);
        }
    };

    const TabButton = ({ id, label, icon: Icon }) => (
        <button
            onClick={() => setActiveTab(id)}
            className={`flex items-center gap-2 px-6 py-3 border-b-2 font-medium text-sm transition-colors ${activeTab === id
                ? "border-brand-500 text-brand-600 dark:text-brand-400"
                : "border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                }`}
        >
            <Icon /> {label}
        </button>
    );

    if (loading) return <div className="p-8 text-center text-gray-500">Loading settings...</div>;

    return (
        <div className="max-w-4xl mx-auto">
            <PageHeader title="Settings" subtitle="Manage your restaurant profile and preferences." icon={<FaCog />} />

            <div className="mb-6 flex overflow-x-auto border-b border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 rounded-t-xl px-4">
                <TabButton id="profile" label="Profile" icon={FaUser} />
                <TabButton id="finance" label="Tax & Finance" icon={FaMoneyBillWave} />
                <TabButton id="staff" label="Staff Management" icon={FaUsers} />
                <TabButton id="security" label="Security" icon={FaLock} />
            </div>

            <div className="bg-white p-6 rounded-b-xl shadow-sm border border-gray-100 dark:bg-gray-800 dark:border-gray-700">

                {/* --- PROFILE TAB --- */}
                {activeTab === "profile" && (
                    <div className="space-y-6 animate-fade-in">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Images */}
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Logo</label>
                                    <div className="relative w-32 h-32 bg-gray-100 rounded-full overflow-hidden border-2 border-dashed border-gray-300 group dark:bg-gray-700 dark:border-gray-600">
                                        {formData.logo ? (
                                            <img src={formData.logo} alt="Logo" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-gray-400 text-2xl"><FaCamera /></div>
                                        )}
                                        <input type="file" name="logo" onChange={handleFileChange} accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" />
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                            <FaCamera />
                                        </div>
                                    </div>
                                </div>
                                <div>
                                    <label className="block text-sm font-bold text-gray-700 dark:text-gray-300 mb-2">Cover Image</label>
                                    <div className="relative w-full h-32 bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 group dark:bg-gray-700 dark:border-gray-600">
                                        {formData.coverImage ? (
                                            <img src={formData.coverImage} alt="Cover" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-gray-400 text-2xl"><FaCamera /></div>
                                        )}
                                        <input type="file" name="coverImage" onChange={handleFileChange} accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" />
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                            <FaCamera />
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Right Column */}
                            <div className="space-y-8">
                                {/* Owner Details (Read Only) */}
                                <div className="space-y-4">
                                    <h3 className="font-bold text-gray-800 dark:text-white border-b border-gray-100 pb-2 mb-4">Owner Information</h3>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Owner Name</label>
                                            <input
                                                type="text" value={ownerData.name} readOnly
                                                className="w-full px-4 py-2 border bg-gray-50 text-gray-500 rounded-lg focus:ring-0 dark:bg-gray-700/50 dark:border-gray-600 dark:text-gray-400"
                                            />
                                        </div>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Login Email</label>
                                            <input
                                                type="text" value={ownerData.email} readOnly
                                                className="w-full px-4 py-2 border bg-gray-50 text-gray-500 rounded-lg focus:ring-0 dark:bg-gray-700/50 dark:border-gray-600 dark:text-gray-400"
                                            />
                                        </div>
                                    </div>
                                </div>

                                {/* Details */}
                                <div className="space-y-4">
                                    <h3 className="font-bold text-gray-800 dark:text-white border-b border-gray-100 pb-2 mb-4">Restaurant Details</h3>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Restaurant Name</label>
                                        <input
                                            type="text" name="name" value={formData.name} onChange={handleInputChange}
                                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Phone Number</label>
                                        <input
                                            type="text" name="phone" value={formData.phone} onChange={handleInputChange}
                                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Email (Contact)</label>
                                        <input
                                            type="email" name="email" value={formData.email} onChange={handleInputChange}
                                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        />
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Address</label>
                                        <textarea
                                            name="address" value={formData.address} onChange={handleInputChange} rows="3"
                                            className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                        ></textarea>
                                    </div>
                                    <div>
                                        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Primary Color</label>
                                        <div className="flex items-center gap-2">
                                            <input
                                                type="color" name="primaryColor" value={formData.primaryColor} onChange={handleInputChange}
                                                className="h-10 w-20 p-1 border rounded cursor-pointer"
                                            />
                                            <span className="text-gray-500 text-sm">{formData.primaryColor}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-end pt-4">
                            <Button onClick={saveProfile} disabled={saving} isLoading={saving} className="flex items-center gap-2">
                                <FaSave /> Save Changes
                            </Button>
                        </div>
                    </div>
                )}

                {/* --- FINANCE TAB --- */}
                {activeTab === "finance" && (
                    <div className="space-y-6 animate-fade-in max-w-lg">
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Currency Code</label>
                            <input
                                type="text" name="currency" value={formData.currency} onChange={handleInputChange}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white uppercase"
                                maxLength={3}
                            />
                            <p className="text-xs text-gray-500 mt-1">e.g. USD, EUR, INR</p>
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Tax Rate (%)</label>
                            <input
                                type="number" name="taxRate" value={formData.taxRate} onChange={handleInputChange}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                min="0" max="100" step="0.1"
                            />
                            <p className="text-xs text-gray-500 mt-1">This percentage will be added to all orders automatically.</p>
                        </div>

                        <div className="border-t border-gray-100 pt-6 mt-6">
                            <h3 className="font-bold text-gray-800 dark:text-white mb-4">Payment Methods</h3>

                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">UPI ID / VPA</label>
                                <input
                                    type="text" name="upiId" value={formData.upiId || ''} onChange={handleInputChange}
                                    placeholder="e.g. restaurant@upi"
                                    className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                />
                            </div>

                            <div className="mb-4">
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">Payment QR Code</label>
                                <div className="flex items-center gap-4">
                                    <div className="relative w-32 h-32 bg-gray-100 rounded-lg overflow-hidden border-2 border-dashed border-gray-300 group dark:bg-gray-700 dark:border-gray-600">
                                        {formData.paymentQrImage ? (
                                            <img src={formData.paymentQrImage} alt="QR Code" className="w-full h-full object-cover" />
                                        ) : (
                                            <div className="flex items-center justify-center h-full text-gray-400 text-xs text-center p-2">Upload QR</div>
                                        )}
                                        <input type="file" name="paymentQrImage" onChange={handleFileChange} accept="image/*" className="absolute inset-0 opacity-0 cursor-pointer" />
                                        <div className="absolute inset-0 bg-black/50 flex items-center justify-center text-white opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none">
                                            <FaCamera />
                                        </div>
                                    </div>
                                    <div className="text-xs text-gray-500 max-w-xs">
                                        Upload your UPI QR code or any other payment QR. This will be shown to customers when they are ready to pay.
                                    </div>
                                </div>
                            </div>
                        </div>

                        <div className="flex justify-start pt-4">
                            <Button onClick={saveProfile} disabled={saving} isLoading={saving} className="flex items-center gap-2">
                                <FaSave /> Update Finance & Payment
                            </Button>
                        </div>
                    </div>
                )}

                {/* --- STAFF TAB --- */}
                {activeTab === "staff" && (
                    <div className="space-y-6 animate-fade-in">

                        {/* Restaurant ID Display (For Reference) */}
                        <div className="bg-brand-50 border border-brand-200 p-6 rounded-xl flex flex-col md:flex-row items-center justify-between gap-4 dark:bg-brand-900/10 dark:border-brand-800">
                            <div>
                                <h3 className="font-bold text-lg text-brand-800 dark:text-brand-300">Staff Access</h3>
                                <p className="text-brand-600 dark:text-brand-400 text-sm">Share this link with your staff to login.</p>
                            </div>
                            <div className="flex items-center gap-2">
                                <div className="bg-white px-4 py-2 rounded-lg shadow-sm border border-brand-100 dark:bg-gray-800 dark:border-gray-700 font-mono text-sm text-gray-600 dark:text-gray-300">
                                    {window.location.origin}/staff-login?restaurantId={restaurantId}
                                </div>
                                <Button
                                    onClick={() => {
                                        navigator.clipboard.writeText(`${window.location.origin}/staff-login?restaurantId=${restaurantId}`);
                                        Swal.fire({
                                            toast: true,
                                            position: 'top-end',
                                            icon: 'success',
                                            title: 'Link copied to clipboard',
                                            showConfirmButton: false,
                                            timer: 1500
                                        });
                                    }}
                                    className="px-4 py-2 text-sm"
                                >
                                    Copy Link
                                </Button>
                            </div>
                        </div>

                        <div className="flex justify-between items-center mt-8">
                            <div>
                                <h3 className="text-lg font-bold text-gray-800 dark:text-white">Kitchen Staff</h3>
                                <p className="text-sm text-gray-500">Create accounts with Mobile Number and PIN.</p>
                            </div>
                            <Button onClick={() => {
                                setIsAddingStaff(!isAddingStaff);
                                if (isAddingStaff) {
                                    setEditingStaffId(null);
                                    setNewStaff({ name: "", pin: "", phone: "" });
                                }
                            }} className="flex items-center gap-2">
                                <FaUserPlus /> {isAddingStaff ? "Cancel" : "Add New Staff"}
                            </Button>
                        </div>

                        {/* Add Staff Form */}
                        {isAddingStaff && (
                            <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 dark:bg-gray-700/50 dark:border-gray-600 animate-slide-down">
                                <h4 className="font-bold text-gray-700 dark:text-gray-300 mb-3">{editingStaffId ? "Edit Staff Details" : "New Staff Details"}</h4>
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                                    <input
                                        type="text" placeholder="Staff Name"
                                        value={newStaff.name} onChange={e => setNewStaff({ ...newStaff, name: e.target.value })}
                                        className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    />
                                    <input
                                        type="tel" placeholder="Mobile Number"
                                        value={newStaff.phone} onChange={e => setNewStaff({ ...newStaff, phone: e.target.value })}
                                        className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                    />
                                    <input
                                        type="text" placeholder={editingStaffId ? "New PIN (Leave blank to keep)" : "Set 4-6 Digit PIN"}
                                        value={newStaff.pin} onChange={e => setNewStaff({ ...newStaff, pin: e.target.value })}
                                        className="px-4 py-2 border rounded-lg dark:bg-gray-700 dark:border-gray-600 dark:text-white font-mono"
                                        maxLength={6}
                                    />
                                    <div className="flex items-center gap-2">
                                        <Button onClick={handleAddStaff} disabled={saving} isLoading={saving} className="flex-1">{editingStaffId ? "Update" : "Create"}</Button>
                                        <Button onClick={cancelEdit} variant="secondary" className="px-3">Cancel</Button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Staff List */}
                        <div className="bg-white border rounded-xl overflow-hidden dark:bg-gray-800 dark:border-gray-700">
                            <table className="w-full text-left">
                                <thead className="bg-gray-50 dark:bg-gray-700 border-b dark:border-gray-600">
                                    <tr>
                                        <th className="px-6 py-3 text-sm font-bold text-gray-500 uppercase">Name</th>
                                        <th className="px-6 py-3 text-sm font-bold text-gray-500 uppercase">Mobile</th>
                                        <th className="px-6 py-3 text-sm font-bold text-gray-500 uppercase">Role</th>
                                        <th className="px-6 py-3 text-sm font-bold text-gray-500 uppercase">Created</th>
                                        <th className="px-6 py-3 text-sm font-bold text-gray-500 uppercase text-right">Actions</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
                                    {staffList.length === 0 ? (
                                        <tr>
                                            <td colSpan="5" className="px-6 py-8 text-center text-gray-400">No staff accounts created yet.</td>
                                        </tr>
                                    ) : (
                                        staffList.map(staff => (
                                            <tr key={staff.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors">
                                                <td className="px-6 py-4 font-bold text-gray-800 dark:text-white">{staff.name}</td>
                                                <td className="px-6 py-4 text-gray-600 dark:text-gray-300 font-mono">{staff.phone || 'N/A'}</td>
                                                <td className="px-6 py-4"><span className="px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs font-bold uppercase dark:bg-blue-900/30 dark:text-blue-300">{staff.role}</span></td>
                                                <td className="px-6 py-4 text-gray-400 text-sm">{new Date(staff.createdAt).toLocaleDateString()}</td>
                                                <td className="px-6 py-4 text-right">
                                                    <button onClick={() => startEditStaff(staff)} className="text-gray-500 hover:text-brand-500 transition-colors">
                                                        <FaEdit />
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                </tbody>
                            </table>
                        </div>
                    </div>
                )}

                {/* --- SECURITY TAB --- */}
                {activeTab === "security" && (
                    <div className="space-y-6 animate-fade-in max-w-lg">
                        <div className="bg-yellow-50 border border-yellow-200 text-yellow-800 px-4 py-3 rounded-lg text-sm mb-4 dark:bg-yellow-900/10 dark:border-yellow-700 dark:text-yellow-200">
                            For security, you must enter your current password to set a new one.
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Current Password</label>
                            <input
                                type="password" name="oldPassword" value={passwordData.oldPassword} onChange={handlePasswordChange}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">New Password</label>
                            <input
                                type="password" name="newPassword" value={passwordData.newPassword} onChange={handlePasswordChange}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                        </div>
                        <div>
                            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Confirm New Password</label>
                            <input
                                type="password" name="confirmPassword" value={passwordData.confirmPassword} onChange={handlePasswordChange}
                                className="w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-brand-500 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                            />
                        </div>
                        <div className="flex justify-start pt-4">
                            <Button onClick={savePassword} disabled={saving} isLoading={saving} variant="danger" className="flex items-center gap-2">
                                <FaLock /> Change Password
                            </Button>
                        </div>
                    </div>
                )}

            </div>
        </div >
    );
}
