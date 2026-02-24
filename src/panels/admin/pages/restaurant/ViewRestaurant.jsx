import React, { useEffect, useState, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getRestaurantById, updateRestaurantPassword, getRestaurantOrders, getRestaurantStaff } from '../../services/restaurantService';
import PageMeta from '../../../../components/common/PageMeta';
import PageBreadcrumb from '../../../../components/common/PageBreadcrumb';
import Badge from '../../../../components/ui/badge/Badge';
import Button from '../../../../components/ui/button/Button';
import Modal from '../../../../components/ui/modal/Modal';
import Label from '../../../../components/form/Label';
import Input from '../../../../components/form/input/Input';
import Swal from 'sweetalert2';
import { SWAL_SETTINGS } from '../../../../utils/Constants';
import {
    FaStore, FaListAlt, FaChartLine, FaCog, FaEdit, FaKey,
    FaChevronLeft, FaChevronRight, FaFilter, FaCalendarAlt, FaMapMarkerAlt,
    FaPhone, FaEnvelope, FaUser, FaClock, FaReceipt, FaMoneyBillAlt,
    FaSearch, FaTimes, FaEye, FaTable, FaUtensils, FaUsers, FaLock, FaCheckCircle, FaBan
} from 'react-icons/fa';

// ----------------------------
// Reusable Stat Card
// ----------------------------
const StatCard = ({ label, value, color = 'brand' }) => (
    <div className={`bg-${color}-50 dark:bg-${color}-900/20 border border-${color}-100 dark:border-${color}-800 rounded-xl p-4`}>
        <p className="text-xs uppercase font-semibold text-gray-500 dark:text-gray-400 mb-1">{label}</p>
        <p className={`text-2xl font-bold text-${color}-600 dark:text-${color}-400`}>{value}</p>
    </div>
);

// ----------------------------
// Custom Pagination
// ----------------------------
const Pagination = ({ meta, onChange }) => {
    if (!meta || meta.totalPages <= 1) return null;
    const { page, totalPages } = meta;
    const pages = [];

    for (let i = 1; i <= totalPages; i++) {
        if (i === 1 || i === totalPages || (i >= page - 1 && i <= page + 1)) {
            pages.push(i);
        } else if (pages[pages.length - 1] !== '...') {
            pages.push('...');
        }
    }

    return (
        <div className="flex items-center justify-between mt-4">
            <p className="text-sm text-gray-500">
                Page {page} of {totalPages} &bull; {meta.total} total
            </p>
            <div className="flex items-center gap-1">
                <button
                    disabled={page <= 1}
                    onClick={() => onChange(page - 1)}
                    className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                ><FaChevronLeft size={12} /></button>

                {pages.map((p, i) => p === '...' ? (
                    <span key={i} className="px-2 text-gray-400">…</span>
                ) : (
                    <button
                        key={p}
                        onClick={() => onChange(p)}
                        className={`w-8 h-8 rounded-lg text-sm font-medium transition ${p === page
                            ? 'bg-brand-600 text-white'
                            : 'border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-800 text-gray-700 dark:text-gray-300'
                            }`}
                    >{p}</button>
                ))}

                <button
                    disabled={page >= totalPages}
                    onClick={() => onChange(page + 1)}
                    className="p-2 rounded-lg border border-gray-200 dark:border-gray-700 disabled:opacity-40 hover:bg-gray-50 dark:hover:bg-gray-800 transition"
                ><FaChevronRight size={12} /></button>
            </div>
        </div>
    );
};

// ----------------------------
// Status badge colors
// ----------------------------
const statusColor = {
    PENDING: 'warning',
    PREPARING: 'warning',
    READY: 'info',
    SERVED: 'info',
    PAYMENT_PROCESSING: 'warning',
    COMPLETED: 'success',
    CANCELLED: 'error',
};

// ----------------------------
// TABS
// ----------------------------
const TABS = [
    { id: 'general', label: 'General', icon: FaStore },
    { id: 'orders', label: 'Orders', icon: FaListAlt },
    { id: 'sales', label: 'Sales', icon: FaChartLine },
    { id: 'staff', label: 'Staff', icon: FaUsers },
    { id: 'config', label: 'Config', icon: FaCog },
];

// ============================
// Main Component
// ============================
const ViewRestaurant = () => {
    const { id } = useParams();
    const [restaurant, setRestaurant] = useState(null);
    const [loading, setLoading] = useState(true);
    const [activeTab, setActiveTab] = useState('general');

    // Password Modal
    const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
    const [passwordData, setPasswordData] = useState({ password: '', confirmPassword: '' });
    const [passwordLoading, setPasswordLoading] = useState(false);

    // Orders Tab State
    const [orders, setOrders] = useState([]);
    const [ordersMeta, setOrdersMeta] = useState(null);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [orderFilters, setOrderFilters] = useState({
        page: 1, limit: 10, status: '', startDate: '', endDate: '', sortOrder: 'desc', search: ''
    });
    const [searchInput, setSearchInput] = useState('');
    const [selectedOrder, setSelectedOrder] = useState(null);

    // Staff Tab State
    const [staff, setStaff] = useState([]);
    const [staffLoading, setStaffLoading] = useState(false);
    const [visiblePins, setVisiblePins] = useState({});

    const togglePinVisibility = (staffId) =>
        setVisiblePins(prev => ({ ...prev, [staffId]: !prev[staffId] }));

    // Fetch restaurant details
    useEffect(() => {
        const fetchDetails = async () => {
            try {
                const response = await getRestaurantById(id);
                if (response.success) setRestaurant(response.data);
            } catch (error) {
                console.error("Failed to fetch restaurant details", error);
            } finally {
                setLoading(false);
            }
        };
        fetchDetails();
    }, [id]);

    // Fetch orders when tab is active or filters change
    const fetchOrders = useCallback(async () => {
        if (activeTab !== 'orders' && activeTab !== 'sales') return;
        setOrdersLoading(true);
        try {
            const res = await getRestaurantOrders(id, orderFilters);
            setOrders(res?.data || []);
            setOrdersMeta(res?.meta || null);
        } catch (err) {
            console.error('Failed to fetch orders', err);
        } finally {
            setOrdersLoading(false);
        }
    }, [id, activeTab, orderFilters]);

    useEffect(() => {
        fetchOrders();
    }, [fetchOrders]);

    // Fetch staff when tab is active
    useEffect(() => {
        if (activeTab !== 'staff') return;
        const fetchStaff = async () => {
            setStaffLoading(true);
            try {
                const res = await getRestaurantStaff(id);
                setStaff(res?.data || []);
            } catch (err) {
                console.error('Failed to fetch staff', err);
            } finally {
                setStaffLoading(false);
            }
        };
        fetchStaff();
    }, [id, activeTab]);

    // ------ Sales computed ------
    const totalRevenue = orders.filter(o => o.status === 'COMPLETED').reduce((sum, o) => sum + Number(o.totalAmount || 0), 0);
    const completedOrders = orders.filter(o => o.status === 'COMPLETED').length;
    const cancelledOrders = orders.filter(o => o.status === 'CANCELLED').length;
    const avgOrderValue = completedOrders > 0 ? (totalRevenue / completedOrders) : 0;

    // Password handlers
    const handlePasswordChange = (e) => {
        const { name, value } = e.target;
        setPasswordData(prev => ({ ...prev, [name]: value }));
    };

    const submitPasswordChange = async (e) => {
        e.preventDefault();
        if (passwordData.password !== passwordData.confirmPassword) {
            return Swal.fire({ title: 'Error', text: 'Passwords do not match', icon: 'error', ...SWAL_SETTINGS });
        }
        if (passwordData.password.length < 6) {
            return Swal.fire({ title: 'Error', text: 'Password must be at least 6 characters', icon: 'error', ...SWAL_SETTINGS });
        }
        setPasswordLoading(true);
        try {
            const response = await updateRestaurantPassword(id, passwordData.password);
            setIsPasswordModalOpen(false);
            setPasswordData({ password: '', confirmPassword: '' });
            await Swal.fire({ title: 'Success', text: response.message || 'Password updated', icon: 'success', ...SWAL_SETTINGS });
        } catch (error) {
            Swal.fire({ title: 'Error', text: error.response?.data?.message || 'Failed to update password', icon: 'error', ...SWAL_SETTINGS });
        } finally {
            setPasswordLoading(false);
        }
    };

    if (loading) return <div className="p-10 text-center text-gray-400">Loading restaurant...</div>;
    if (!restaurant) return <div className="p-10 text-center text-red-400">Restaurant not found.</div>;

    const owner = restaurant.users?.[0];

    return (
        <>
            <PageMeta title={`${restaurant.name} | Admin`} description="Restaurant Details" />
            <PageBreadcrumb
                items={[
                    { title: "Restaurants", to: "/admin/restaurant/list" },
                    { title: restaurant.name, to: `/admin/restaurant/view/${id}` },
                ]}
            />

            {/* Header Banner */}
            <div className="relative rounded-2xl overflow-hidden mb-6 shadow-sm">
                {restaurant.coverImage ? (
                    <img src={restaurant.coverImage} alt="Cover" className="w-full h-40 object-cover" />
                ) : (
                    <div className="w-full h-40 bg-gradient-to-r from-brand-500 to-brand-700" />
                )}
                <div className="absolute inset-0 bg-black/40" />
                <div className="absolute bottom-4 left-6 flex items-end gap-4">
                    {restaurant.logo ? (
                        <img src={restaurant.logo} alt="Logo" className="w-16 h-16 rounded-full border-4 border-white shadow-lg object-cover" />
                    ) : (
                        <div className="w-16 h-16 rounded-full border-4 border-white shadow-lg bg-brand-600 flex items-center justify-center text-white text-xl font-bold">
                            {restaurant.name.charAt(0)}
                        </div>
                    )}
                    <div className="text-white">
                        <h1 className="text-2xl font-bold leading-tight">{restaurant.name}</h1>
                        <p className="text-white/70 text-sm">{restaurant.slug}</p>
                    </div>
                </div>
                <div className="absolute top-4 right-4 flex gap-2">
                    <Badge variant="light" color={restaurant.status === 'ACTIVE' ? 'success' : 'warning'}>
                        {restaurant.status}
                    </Badge>
                    <Link to={`/admin/restaurant/edit/${id}`}>
                        <Button size="sm" variant="outline"><FaEdit className="mr-1" />Edit</Button>
                    </Link>
                    <Button size="sm" variant="outline" onClick={() => setIsPasswordModalOpen(true)}>
                        <FaKey className="mr-1" />Password
                    </Button>
                </div>
            </div>

            {/* TAB BAR */}
            <div className="flex gap-1 border-b border-gray-200 dark:border-gray-700 mb-6">
                {TABS.map(tab => {
                    const Icon = tab.icon;
                    return (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex items-center gap-2 px-5 py-3 text-sm font-semibold border-b-2 transition-all -mb-px ${activeTab === tab.id
                                ? 'border-brand-600 text-brand-600'
                                : 'border-transparent text-gray-500 hover:text-gray-800 dark:hover:text-gray-200'
                                }`}
                        >
                            <Icon size={14} /> {tab.label}
                        </button>
                    );
                })}
            </div>

            {/* =================== GENERAL TAB =================== */}
            {activeTab === 'general' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Contact */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
                        <h3 className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-4">Contact Info</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex items-center gap-3"><FaEnvelope className="text-brand-500" /><span className="text-gray-500 w-28">Email:</span><span className="font-medium text-gray-900 dark:text-white">{restaurant.email || 'N/A'}</span></div>
                            <div className="flex items-center gap-3"><FaPhone className="text-brand-500" /><span className="text-gray-500 w-28">Phone:</span><span className="font-medium text-gray-900 dark:text-white">{restaurant.phone || 'N/A'}</span></div>
                            <div className="flex items-center gap-3"><FaMapMarkerAlt className="text-brand-500" /><span className="text-gray-500 w-28">Address:</span><span className="font-medium text-gray-900 dark:text-white">{restaurant.address || 'N/A'}</span></div>
                        </div>
                    </div>

                    {/* Owner */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
                        <h3 className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-4">Owner Account</h3>
                        {owner ? (
                            <div className="space-y-3 text-sm">
                                <div className="flex items-center gap-3"><FaUser className="text-brand-500" /><span className="text-gray-500 w-28">Name:</span><span className="font-medium text-gray-900 dark:text-white">{owner.name}</span></div>
                                <div className="flex items-center gap-3"><FaEnvelope className="text-brand-500" /><span className="text-gray-500 w-28">Login Email:</span><span className="font-medium text-gray-900 dark:text-white">{owner.email}</span></div>
                                <div className="flex items-center gap-3"><FaPhone className="text-brand-500" /><span className="text-gray-500 w-28">Phone:</span><span className="font-medium text-gray-900 dark:text-white">{owner.phone || 'N/A'}</span></div>
                            </div>
                        ) : (
                            <p className="text-sm text-gray-400 italic">No owner linked</p>
                        )}
                    </div>

                    {/* System Info */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
                        <h3 className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-4">System Info</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex items-start gap-3"><span className="text-gray-500 w-28 shrink-0">ID:</span><span className="font-mono text-xs text-gray-600 dark:text-gray-400 break-all">{restaurant.id}</span></div>
                            <div className="flex items-center gap-3"><FaClock className="text-brand-500" /><span className="text-gray-500 w-28">Created:</span><span className="font-medium text-gray-900 dark:text-white">{new Date(restaurant.createdAt).toLocaleString()}</span></div>
                            <div className="flex items-center gap-3"><FaClock className="text-brand-500" /><span className="text-gray-500 w-28">Updated:</span><span className="font-medium text-gray-900 dark:text-white">{new Date(restaurant.updatedAt).toLocaleString()}</span></div>
                        </div>
                    </div>

                    {/* Customisation */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
                        <h3 className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-4">Customisation</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex items-center gap-3">
                                <span className="text-gray-500 w-28">Theme Color:</span>
                                <div className="w-6 h-6 rounded-full border" style={{ backgroundColor: restaurant.primaryColor }} />
                                <span className="font-mono text-gray-700 dark:text-gray-300">{restaurant.primaryColor}</span>
                            </div>
                            <div className="flex items-center gap-3"><span className="text-gray-500 w-28">Currency:</span><span className="font-medium text-gray-900 dark:text-white">{restaurant.currency}</span></div>
                            <div className="flex items-center gap-3"><span className="text-gray-500 w-28">Tax Rate:</span><span className="font-medium text-gray-900 dark:text-white">{restaurant.taxRate}%</span></div>
                            <div className="flex items-center gap-3"><span className="text-gray-500 w-28">Login Code:</span><span className="font-mono font-bold text-brand-600 text-base tracking-widest">{restaurant.loginCode || 'N/A'}</span></div>
                        </div>
                    </div>
                </div>
            )}

            {/* =================== ORDERS TAB =================== */}
            {activeTab === 'orders' && (
                <div>
                    {/* Filters */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 mb-4 shadow-sm">
                        {/* Search row */}
                        <div className="flex gap-2 mb-3">
                            <div className="relative flex-1">
                                <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" size={13} />
                                <input
                                    type="text"
                                    placeholder="Search by customer name or order number (e.g. 28)…  press Enter"
                                    value={searchInput}
                                    onChange={e => setSearchInput(e.target.value)}
                                    onKeyDown={e => e.key === 'Enter' && setOrderFilters(f => ({ ...f, search: searchInput, page: 1 }))}
                                    className="w-full text-sm border border-gray-200 dark:border-gray-700 rounded-lg pl-9 pr-4 py-2 bg-white dark:bg-gray-900 text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-500 outline-none"
                                />
                            </div>
                            <button
                                onClick={() => setOrderFilters(f => ({ ...f, search: searchInput, page: 1 }))}
                                className="px-4 py-2 bg-brand-600 text-white text-sm rounded-lg hover:bg-brand-700 transition font-medium"
                            >Search</button>
                            {orderFilters.search && (
                                <button
                                    onClick={() => { setSearchInput(''); setOrderFilters(f => ({ ...f, search: '', page: 1 })); }}
                                    className="p-2 text-gray-400 hover:text-red-500 transition" title="Clear search"
                                ><FaTimes size={14} /></button>
                            )}
                        </div>
                        {/* Filter row */}
                        <div className="flex flex-wrap gap-3 items-end">
                            <div className="flex flex-col gap-1">
                                <label className="text-xs text-gray-500 font-medium"><FaCalendarAlt className="inline mr-1" />From</label>
                                <input type="date" value={orderFilters.startDate}
                                    onChange={e => setOrderFilters(f => ({ ...f, startDate: e.target.value, page: 1 }))}
                                    className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-900 text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-500"
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs text-gray-500 font-medium"><FaCalendarAlt className="inline mr-1" />To</label>
                                <input type="date" value={orderFilters.endDate}
                                    onChange={e => setOrderFilters(f => ({ ...f, endDate: e.target.value, page: 1 }))}
                                    className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-900 text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-500"
                                />
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs text-gray-500 font-medium"><FaFilter className="inline mr-1" />Status</label>
                                <select value={orderFilters.status}
                                    onChange={e => setOrderFilters(f => ({ ...f, status: e.target.value, page: 1 }))}
                                    className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-900 text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-500"
                                >
                                    <option value="">All Status</option>
                                    {['PENDING', 'PREPARING', 'READY', 'SERVED', 'PAYMENT_PROCESSING', 'COMPLETED', 'CANCELLED'].map(s => (
                                        <option key={s} value={s}>{s}</option>
                                    ))}
                                </select>
                            </div>
                            <div className="flex flex-col gap-1">
                                <label className="text-xs text-gray-500 font-medium">Per page</label>
                                <select value={orderFilters.limit}
                                    onChange={e => setOrderFilters(f => ({ ...f, limit: e.target.value, page: 1 }))}
                                    className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-900 text-gray-800 dark:text-white"
                                >
                                    {[10, 25, 50].map(n => <option key={n} value={n}>{n}/page</option>)}
                                </select>
                            </div>
                            <button onClick={() => { setSearchInput(''); setOrderFilters({ page: 1, limit: 10, status: '', startDate: '', endDate: '', sortOrder: 'desc', search: '' }); }}
                                className="text-sm text-gray-500 hover:text-red-500 underline ml-auto">Clear all</button>
                        </div>
                    </div>

                    {/* Orders Table */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                        {ordersLoading ? (
                            <div className="py-16 text-center text-gray-400">Loading orders...</div>
                        ) : orders.length === 0 ? (
                            <div className="py-16 text-center">
                                <FaReceipt className="mx-auto mb-3 text-gray-300" size={32} />
                                <p className="text-gray-400">{orderFilters.search ? `No orders matching "${orderFilters.search}"` : 'No orders found'}</p>
                            </div>
                        ) : (
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                                    <tr>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">#</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Customer</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Table</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Items</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Amount</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                        <th className="text-left px-4 py-3 text-xs font-semibold text-gray-500 uppercase">Date</th>
                                        <th className="px-4 py-3"></th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                                    {orders.map(order => (
                                        <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition">
                                            <td className="px-4 py-3 font-bold text-brand-600">#{order.idx}</td>
                                            <td className="px-4 py-3 text-gray-700 dark:text-gray-300">
                                                <div>{order.customer?.name || order.customerName || <span className="text-gray-400 italic">Guest</span>}</div>
                                                {(order.customer?.phone || order.customerPhone) && (
                                                    <div className="text-xs text-gray-400">{order.customer?.phone || order.customerPhone}</div>
                                                )}
                                            </td>
                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{order.table?.name || <span className="text-gray-400 italic">Takeaway</span>}</td>
                                            <td className="px-4 py-3 text-gray-600 dark:text-gray-400">{order.items?.length || 0} items</td>
                                            <td className="px-4 py-3 font-semibold text-gray-800 dark:text-white">
                                                {restaurant.currency} {Number(order.totalAmount).toFixed(2)}
                                            </td>
                                            <td className="px-4 py-3">
                                                <Badge variant="light" color={statusColor[order.status] || 'default'} size="sm">
                                                    {order.status}
                                                </Badge>
                                            </td>
                                            <td className="px-4 py-3 text-gray-400 text-xs">
                                                {new Date(order.createdAt).toLocaleString()}
                                            </td>
                                            <td className="px-4 py-3">
                                                <button
                                                    onClick={() => setSelectedOrder(order)}
                                                    title="View order details"
                                                    className="p-2 rounded-lg text-gray-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition"
                                                ><FaEye size={15} /></button>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                        <div className="px-4 py-3 border-t border-gray-100 dark:border-gray-700">
                            <Pagination
                                meta={ordersMeta}
                                onChange={(p) => setOrderFilters(f => ({ ...f, page: p }))}
                            />
                        </div>
                    </div>
                </div>
            )}

            {/* =================== SALES TAB =================== */}
            {activeTab === 'sales' && (
                <div>
                    {/* Date filter for sales */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-4 mb-5 flex flex-wrap gap-3 items-end shadow-sm">
                        <div className="flex flex-col gap-1">
                            <label className="text-xs text-gray-500 font-medium"><FaCalendarAlt className="inline mr-1" />From</label>
                            <input type="date" value={orderFilters.startDate}
                                onChange={e => setOrderFilters(f => ({ ...f, startDate: e.target.value, page: 1, limit: 9999 }))}
                                className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-900 text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-500"
                            />
                        </div>
                        <div className="flex flex-col gap-1">
                            <label className="text-xs text-gray-500 font-medium"><FaCalendarAlt className="inline mr-1" />To</label>
                            <input type="date" value={orderFilters.endDate}
                                onChange={e => setOrderFilters(f => ({ ...f, endDate: e.target.value, page: 1, limit: 9999 }))}
                                className="text-sm border border-gray-200 dark:border-gray-700 rounded-lg px-3 py-2 bg-white dark:bg-gray-900 text-gray-800 dark:text-white focus:ring-2 focus:ring-brand-500"
                            />
                        </div>
                        <button onClick={() => setOrderFilters({ page: 1, limit: 9999, status: '', startDate: '', endDate: '', sortOrder: 'desc' })}
                            className="text-sm text-gray-500 hover:text-red-500 underline ml-auto">Clear</button>
                    </div>

                    {/* Summary Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                        <StatCard label="Total Revenue" value={`${restaurant.currency} ${totalRevenue.toFixed(2)}`} color="brand" />
                        <StatCard label="Completed Orders" value={completedOrders} color="green" />
                        <StatCard label="Cancelled Orders" value={cancelledOrders} color="red" />
                        <StatCard label="Avg Order Value" value={`${restaurant.currency} ${avgOrderValue.toFixed(2)}`} color="orange" />
                    </div>

                    {/* Revenue breakdown by items */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
                        <h3 className="text-sm font-semibold text-gray-700 dark:text-white mb-4 flex items-center gap-2">
                            <FaMoneyBillAlt className="text-brand-500" /> Completed Orders Breakdown
                        </h3>
                        {ordersLoading ? (
                            <div className="py-8 text-center text-gray-400">Loading...</div>
                        ) : (
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700/50">
                                    <tr>
                                        <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500 uppercase">#</th>
                                        <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Customer</th>
                                        <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Items</th>
                                        <th className="text-right px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Amount</th>
                                        <th className="text-left px-4 py-2 text-xs font-semibold text-gray-500 uppercase">Date</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-gray-700">
                                    {orders.filter(o => o.status === 'COMPLETED').map(order => (
                                        <tr key={order.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30">
                                            <td className="px-4 py-2 font-bold text-brand-600">#{order.idx}</td>
                                            <td className="px-4 py-2 text-gray-700 dark:text-gray-300">{order.customer?.name || order.customerName || 'Guest'}</td>
                                            <td className="px-4 py-2 text-gray-500">{order.items?.length || 0}</td>
                                            <td className="px-4 py-2 text-right font-semibold text-green-600">{restaurant.currency} {Number(order.totalAmount).toFixed(2)}</td>
                                            <td className="px-4 py-2 text-gray-400 text-xs">{new Date(order.createdAt).toLocaleDateString()}</td>
                                        </tr>
                                    ))}
                                    {orders.filter(o => o.status === 'COMPLETED').length === 0 && (
                                        <tr><td colSpan="5" className="px-4 py-8 text-center text-gray-400">No completed orders</td></tr>
                                    )}
                                </tbody>
                                {orders.filter(o => o.status === 'COMPLETED').length > 0 && (
                                    <tfoot className="border-t-2 border-gray-200 dark:border-gray-600">
                                        <tr>
                                            <td colSpan="3" className="px-4 py-3 font-bold text-gray-700 dark:text-white">Total</td>
                                            <td className="px-4 py-3 text-right font-bold text-xl text-brand-600">{restaurant.currency} {totalRevenue.toFixed(2)}</td>
                                            <td></td>
                                        </tr>
                                    </tfoot>
                                )}
                            </table>
                        )}
                    </div>
                </div>
            )}

            {/* =================== STAFF TAB =================== */}
            {activeTab === 'staff' && (
                <div>
                    {/* Header row */}
                    <div className="flex items-center justify-between mb-4">
                        <div>
                            <h3 className="text-base font-bold text-gray-800 dark:text-white flex items-center gap-2">
                                <FaUsers className="text-brand-500" /> Staff Members
                            </h3>
                            <p className="text-xs text-gray-400 mt-0.5">
                                {staffLoading ? 'Loading…' : `${staff.length} staff member${staff.length !== 1 ? 's' : ''}`}
                            </p>
                        </div>
                    </div>

                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                        {staffLoading ? (
                            <div className="py-16 text-center text-gray-400">Loading staff…</div>
                        ) : staff.length === 0 ? (
                            <div className="py-16 text-center">
                                <FaUsers className="mx-auto mb-3 text-gray-300" size={32} />
                                <p className="text-gray-400">No staff members found for this restaurant</p>
                            </div>
                        ) : (
                            <table className="w-full text-sm">
                                <thead className="bg-gray-50 dark:bg-gray-700/50 border-b border-gray-100 dark:border-gray-700">
                                    <tr>
                                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">#</th>
                                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Name</th>
                                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Phone</th>
                                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">PIN</th>
                                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                        <th className="text-left px-5 py-3 text-xs font-semibold text-gray-500 uppercase">Joined</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-50 dark:divide-gray-700/50">
                                    {staff.map((member, idx) => (
                                        <tr key={member.id} className="hover:bg-gray-50 dark:hover:bg-gray-700/30 transition">
                                            {/* Row number */}
                                            <td className="px-5 py-4 text-gray-400 font-mono text-xs">{idx + 1}</td>

                                            {/* Name */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-3">
                                                    <div className="w-8 h-8 rounded-full bg-brand-100 dark:bg-brand-900/30 flex items-center justify-center text-brand-600 font-bold text-sm">
                                                        {member.name?.charAt(0).toUpperCase()}
                                                    </div>
                                                    <span className="font-medium text-gray-800 dark:text-white">{member.name}</span>
                                                </div>
                                            </td>

                                            {/* Phone */}
                                            <td className="px-5 py-4 text-gray-600 dark:text-gray-400">
                                                {member.phone
                                                    ? <span className="flex items-center gap-1.5"><FaPhone size={11} className="text-gray-400" />{member.phone}</span>
                                                    : <span className="text-gray-300 italic">—</span>
                                                }
                                            </td>

                                            {/* PIN with reveal toggle */}
                                            <td className="px-5 py-4">
                                                <div className="flex items-center gap-2">
                                                    <span className={`font-mono text-sm font-bold tracking-widest ${visiblePins[member.id] ? 'text-brand-600' : 'text-gray-300 select-none'}`}>
                                                        {visiblePins[member.id] ? (member.pin || '—') : '••••'}
                                                    </span>
                                                    <button
                                                        onClick={() => togglePinVisibility(member.id)}
                                                        className="p-1 rounded text-gray-400 hover:text-brand-600 hover:bg-brand-50 dark:hover:bg-brand-900/20 transition"
                                                        title={visiblePins[member.id] ? 'Hide PIN' : 'Reveal PIN'}
                                                    >
                                                        {visiblePins[member.id] ? <FaEye size={12} /> : <FaLock size={11} />}
                                                    </button>
                                                </div>
                                            </td>

                                            {/* Status */}
                                            <td className="px-5 py-4">
                                                {member.isActive !== false
                                                    ? <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-green-600 bg-green-50 dark:bg-green-900/20 px-2.5 py-1 rounded-full">
                                                        <FaCheckCircle size={10} /> Active
                                                    </span>
                                                    : <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-red-500 bg-red-50 dark:bg-red-900/20 px-2.5 py-1 rounded-full">
                                                        <FaBan size={10} /> Blocked
                                                    </span>
                                                }
                                            </td>

                                            {/* Joined */}
                                            <td className="px-5 py-4 text-gray-400 text-xs">
                                                {new Date(member.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            )}

            {/* =================== CONFIG TAB =================== */}

            {activeTab === 'config' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* Payment Config */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
                        <h3 className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-4 flex items-center gap-2"><FaMoneyBillAlt />Payment Setup</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex items-center gap-3"><span className="text-gray-500 w-28">UPI ID:</span><span className="font-mono font-medium text-gray-800 dark:text-white">{restaurant.upiId || 'Not set'}</span></div>
                            {restaurant.paymentQrImage ? (
                                <div>
                                    <p className="text-gray-500 mb-2">Payment QR:</p>
                                    <img src={restaurant.paymentQrImage} alt="QR" className="w-36 h-36 object-contain rounded-xl border p-2" />
                                </div>
                            ) : (
                                <p className="text-gray-400 italic text-sm">No QR code configured</p>
                            )}
                        </div>
                    </div>

                    {/* Tax & Currency */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
                        <h3 className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-4">Tax & Currency</h3>
                        <div className="space-y-3 text-sm">
                            <div className="flex items-center gap-3"><span className="text-gray-500 w-28">Currency:</span><span className="font-medium text-gray-900 dark:text-white">{restaurant.currency}</span></div>
                            <div className="flex items-center gap-3"><span className="text-gray-500 w-28">Tax Rate:</span><span className="font-bold text-brand-600">{restaurant.taxRate}%</span></div>
                        </div>
                    </div>

                    {/* Login Code */}
                    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-5 shadow-sm">
                        <h3 className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-4">Staff Login Code</h3>
                        <p className="text-4xl font-black tracking-[0.3em] text-brand-600">{restaurant.loginCode || 'N/A'}</p>
                        <p className="text-xs text-gray-400 mt-2">Staff use this code to log in via the staff login page.</p>
                    </div>

                    {/* Danger Zone */}
                    <div className="bg-red-50 dark:bg-red-900/10 rounded-2xl border border-red-100 dark:border-red-800 p-5 shadow-sm">
                        <h3 className="text-xs uppercase tracking-wider text-red-500 font-semibold mb-4">Danger Zone</h3>
                        <Button variant="outline" size="sm" onClick={() => setIsPasswordModalOpen(true)}
                            className="border-red-300 text-red-600 hover:bg-red-50">
                            <FaKey className="mr-2" /> Change Owner Password
                        </Button>
                    </div>
                </div>
            )}

            {/* =================== ORDER DETAIL MODAL =================== */}
            {selectedOrder && (
                <div className="fixed inset-0 z-50 flex justify-end">
                    {/* Backdrop */}
                    <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={() => setSelectedOrder(null)} />
                    {/* Slide-over panel */}
                    <div className="relative w-full max-w-lg bg-white dark:bg-gray-900 shadow-2xl overflow-y-auto flex flex-col h-full">
                        {/* Header */}
                        <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100 dark:border-gray-700 bg-brand-600 text-white">
                            <div>
                                <p className="text-xs text-brand-200 uppercase tracking-wide font-semibold">Order Details</p>
                                <h2 className="text-xl font-bold">#{selectedOrder.idx}</h2>
                            </div>
                            <div className="flex items-center gap-3">
                                <Badge variant="light" color={statusColor[selectedOrder.status] || 'default'}>
                                    {selectedOrder.status}
                                </Badge>
                                <button
                                    onClick={() => setSelectedOrder(null)}
                                    className="p-2 rounded-lg bg-white/20 hover:bg-white/30 transition"
                                ><FaTimes size={14} /></button>
                            </div>
                        </div>

                        <div className="flex-1 p-6 space-y-5">
                            {/* Customer Info */}
                            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                                <h3 className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-3 flex items-center gap-2">
                                    <FaUser size={11} /> Customer
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Name</span>
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {selectedOrder.customer?.name || selectedOrder.customerName || 'Guest'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Phone</span>
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {selectedOrder.customer?.phone || selectedOrder.customerPhone || '—'}
                                        </span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Type</span>
                                        <span className="font-medium text-gray-900 dark:text-white">
                                            {selectedOrder.customer?.isGuest ? 'Guest' : selectedOrder.customer ? 'Registered' : 'Walk-in'}
                                        </span>
                                    </div>
                                </div>
                            </div>

                            {/* Table & Timing */}
                            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                                <h3 className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-3 flex items-center gap-2">
                                    <FaUtensils size={11} /> Table & Timing
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Table</span>
                                        <span className="font-medium text-gray-900 dark:text-white">{selectedOrder.table?.name || 'Takeaway'}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Ordered at</span>
                                        <span className="font-medium text-gray-900 dark:text-white">{new Date(selectedOrder.createdAt).toLocaleString()}</span>
                                    </div>
                                    <div className="flex justify-between">
                                        <span className="text-gray-500">Last updated</span>
                                        <span className="font-medium text-gray-900 dark:text-white">{new Date(selectedOrder.updatedAt).toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Order Items */}
                            <div>
                                <h3 className="text-xs uppercase tracking-wider text-gray-400 font-semibold mb-3 flex items-center gap-2">
                                    <FaReceipt size={11} /> Items Ordered
                                </h3>
                                <div className="space-y-2">
                                    {selectedOrder.items?.map((item, i) => (
                                        <div key={i} className="flex items-center justify-between bg-gray-50 dark:bg-gray-800 rounded-lg px-4 py-3">
                                            <div className="flex-1">
                                                <p className="font-medium text-gray-800 dark:text-white text-sm">{item.menuItem?.name || item.name || 'Item'}</p>
                                                {item.notes && <p className="text-xs text-gray-400 mt-0.5">Note: {item.notes}</p>}
                                            </div>
                                            <div className="text-right ml-4">
                                                <p className="text-xs text-gray-400">x{item.quantity}</p>
                                                <p className="font-semibold text-gray-800 dark:text-white text-sm">
                                                    {restaurant.currency} {Number(item.price * item.quantity).toFixed(2)}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            {/* Amount Breakdown */}
                            <div className="bg-brand-50 dark:bg-brand-900/20 rounded-xl p-4 border border-brand-100 dark:border-brand-800">
                                <h3 className="text-xs uppercase tracking-wider text-brand-500 font-semibold mb-3 flex items-center gap-2">
                                    <FaMoneyBillAlt size={11} /> Amount
                                </h3>
                                <div className="space-y-2 text-sm">
                                    <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                        <span>Subtotal</span>
                                        <span>{restaurant.currency} {Number(selectedOrder.subtotal ?? selectedOrder.totalAmount).toFixed(2)}</span>
                                    </div>
                                    {selectedOrder.taxAmount > 0 && (
                                        <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                            <span>Tax ({restaurant.taxRate}%)</span>
                                            <span>{restaurant.currency} {Number(selectedOrder.taxAmount).toFixed(2)}</span>
                                        </div>
                                    )}
                                    {selectedOrder.surcharge > 0 && (
                                        <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                            <span>Surcharge</span>
                                            <span>{restaurant.currency} {Number(selectedOrder.surcharge).toFixed(2)}</span>
                                        </div>
                                    )}
                                    <div className="flex justify-between font-bold text-lg text-gray-900 dark:text-white border-t border-brand-200 dark:border-brand-700 pt-2 mt-1">
                                        <span>Total</span>
                                        <span className="text-brand-600">{restaurant.currency} {Number(selectedOrder.totalAmount).toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>

                            {/* Order ID */}
                            <div className="text-center text-xs text-gray-300 dark:text-gray-600 font-mono">
                                ID: {selectedOrder.id}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Change Password Modal */}

            <Modal isOpen={isPasswordModalOpen} onClose={() => setIsPasswordModalOpen(false)} title="Change Owner Password">
                <form onSubmit={submitPasswordChange} className="space-y-4">
                    <div>
                        <Label htmlFor="password">New Password</Label>
                        <Input id="password" name="password" type="password" placeholder="Enter new password" value={passwordData.password} onChange={handlePasswordChange} required />
                    </div>
                    <div>
                        <Label htmlFor="confirmPassword">Confirm Password</Label>
                        <Input id="confirmPassword" name="confirmPassword" type="password" placeholder="Confirm new password" value={passwordData.confirmPassword} onChange={handlePasswordChange} required />
                    </div>
                    <div className="flex justify-end gap-3 mt-6">
                        <Button variant="outline" type="button" onClick={() => setIsPasswordModalOpen(false)}>Cancel</Button>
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
