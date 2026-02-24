import React, { useState, useEffect } from "react";
import Price from "../../../../components/common/Price";
import PageHeader from "../../components/shared/PageHeader";
import { FaFire, FaRegClock, FaCheckCircle, FaArrowRight, FaUtensils, FaMoneyBillWave, FaEye, FaQrcode } from "react-icons/fa"; // Added FaQrcode
import { getOrders, updateOrderStatus } from "../../services/orderService";
import { getRestaurant } from "../../services/restaurantService";
import Button from "../../../../components/ui/button/Button";
import Swal from "sweetalert2";

import { initSocket, disconnectSocket } from "../../../../utils/socket";
import { useAuth } from "../../../../contexts/AuthContext";

import OrderDetailsModal from "../../components/orders/OrderDetailsModal"; // Import Modal

export default function LiveOrders() {
    const { restaurantUser, currentRole } = useAuth();
    const restaurantId = restaurantUser?.restaurantId || restaurantUser?.id;

    const [search, setSearch] = useState('');
    const [orders, setOrders] = useState([]);
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [restaurant, setRestaurant] = useState(null);
    const [detailsModalOpen, setDetailsModalOpen] = useState(false);


    // ... inside OrderCard component ...


    useEffect(() => {
        // Fetch restaurant details for QR/UPI
        if (restaurantUser) {
            // We can use the context or fetch fresh. Context might not have QR if it was just uploaded.
            // Let's rely on useAuth context updates if Settings page updates it.
            // But Settings page updates `restaurantUser`, not necessarily the full restaurant object if fields are missing.
            // Best to fetch or rely on what we have. API returns transformed URLs.
            // restaurantUser from `useAuth` might be the limited JWT payload or full user?
            // Actually `useAuth` loads user profile.
            // Let's try to get restaurant details from an API call ensuring we have the QR.
        }
    }, [restaurantUser]);

    // Live Order Filters
    // We want PENDING, PREPARING, COMPLETED
    // We want FIFO (Oldest First) by default

    useEffect(() => {
        if (restaurantId) {
            const fetchRestaurantData = async () => {
                try {
                    const res = await getRestaurant(restaurantId);
                    setRestaurant(res.data || res);
                } catch (err) {
                    console.error("Failed to load restaurant details", err);
                }
            };
            fetchRestaurantData();
        }
    }, [restaurantId]);

    useEffect(() => {
        // Request Notification Permission
        if (Notification.permission !== 'granted') {
            Notification.requestPermission();
        }

        fetchOrders();

        let socket;
        if (restaurantId) {
            socket = initSocket(localStorage.getItem('vira_token'));
            socket.emit('join_restaurant', restaurantId);

            const handleNewOrder = (newOrder) => {
                // Notifications are now handled globally by App/Layout
                // Just update state
                setOrders(prev => {
                    if (prev.find(o => o.id === newOrder.id)) return prev;
                    return [newOrder, ...prev];
                });
            };

            const handleStatusUpdate = (updatedOrder) => {
                setOrders(prev => {
                    // 1. If status is COMPLETED, remove it from the list
                    if (updatedOrder.status === 'COMPLETED') {
                        return prev.filter(o => o.id !== updatedOrder.id);
                    }

                    // 2. Check if order exists
                    const exists = prev.find(o => o.id === updatedOrder.id);

                    // 3. If it exists, update it
                    if (exists) {
                        return prev.map(o => o.id === updatedOrder.id ? updatedOrder : o);
                    }

                    // 4. If it doesn't exist (maybe came from another device/missed initial fetch), add it if it's active
                    if (['PENDING', 'PREPARING', 'READY', 'SERVED', 'PAYMENT_PROCESSING'].includes(updatedOrder.status)) {
                        return [updatedOrder, ...prev];
                    }

                    return prev;
                });

                // If it was the selected order in modal, close modal if completed
                if (updatedOrder.id === selectedOrder?.id && updatedOrder.status === 'COMPLETED') {
                    setPaymentModalOpen(false);
                    setSelectedOrder(null);
                }
            };

            socket.on('new-order', handleNewOrder);
            socket.on('order-status-updated', handleStatusUpdate);

            // Cleanup function
            return () => {
                socket.off('new-order', handleNewOrder);
                socket.off('order-status-updated', handleStatusUpdate);
            };
        }

        // Keep polling as backup
        const interval = setInterval(fetchOrders, 30000);
        return () => {
            clearInterval(interval);
            if (socket) {
                socket.off('new-order');
                socket.off('order-status-updated');
            }
        };
    }, [restaurantId]);

    // Use effect to refetch when filters change, OR filter client side?
    // For Live Orders, usually the list is small enough to filter client side for better UX (no loading states)
    // But since backend now supports it, let's use backend for initial sort order at least.

    // Actually, for "Live" dashboard, we usually want ALL active orders.
    // Let's fetch all (maybe limit 100) sorted ASC.

    const fetchOrders = async () => {
        try {
            // Fetch active orders (Pending/Preparing/Ready)
            // Or just fetch all and filter client side? 
            // Fetch sorted by createdAt ASC (FIFO)
            // Use 'live' mode to get only relevant orders (Pending/Preparing + Recent Completed)
            const res = await getOrders({ sortOrder: 'asc', limit: 100, mode: 'live' });
            // API returns {data: [], meta: { } }
            // If using the new controller response: {status: 'success', data: [], meta: { } }
            // Axios interceptor returns the body.
            setOrders(res.data || []);
        } catch (error) {
            console.error("Failed to fetch orders", error);
        }
    };

    // Client-side filtering for search/status to keep UI snappy and socket updates easy
    const getFilteredOrders = () => {
        let filtered = [...orders];

        if (search) {
            const cleanSearch = search.toLowerCase();
            filtered = filtered.filter(o =>
                (o.idx && o.idx.toString().includes(cleanSearch)) ||
                (o.id && o.id.includes(cleanSearch)) ||
                (o.table?.number && o.table.number.toString().includes(cleanSearch)) ||
                (o.customerName && o.customerName.toLowerCase() !== 'guest' && o.customerName.toLowerCase().includes(cleanSearch)) ||
                (o.customer?.name && o.customer.name.toLowerCase() !== 'guest' && o.customer.name.toLowerCase().includes(cleanSearch))
            );
        }

        return filtered;
    };

    const filteredOrders = getFilteredOrders();

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await updateOrderStatus(orderId, newStatus);
            // Optimistically close modal if completing
            if (newStatus === 'COMPLETED') {
                setPaymentModalOpen(false);
                setSelectedOrder(null);
            }
        } catch (error) {
            Swal.fire("Error", "Failed to update order status", "error");
        }
    };

    const OrderCard = ({ order }) => (
        <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-3 hover:shadow-md transition-all dark:bg-gray-800 dark:border-gray-700">
            <div className="flex justify-between items-start mb-2">
                <div className="flex items-center gap-2">
                    <span className="font-bold text-lg text-brand-600 dark:text-brand-400">#{order.idx || order.id.substring(0, 4)}</span>
                    <button
                        onClick={() => {
                            setSelectedOrder(order);
                            setDetailsModalOpen(true);
                        }}
                        className="text-gray-400 hover:text-brand-600 transition-colors p-1"
                        title="View Details"
                    >
                        <FaEye />
                    </button>
                </div>
                <span className="text-xs font-semibold text-gray-400">{new Date(order.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
            </div>

            {/* Table Number - Only show if present */}
            {order.table?.number && (
                <div className="text-sm font-bold text-gray-800 mb-2 dark:text-white">
                    Table {order.table.number}
                </div>
            )}

            {/* Customer Name - Only show if present and not 'Guest' */}
            {(order.customer?.name || order.customerName) && (order.customer?.name || order.customerName).toLowerCase() !== 'guest' && (
                <div className="text-xs font-bold text-brand-600 mb-2 dark:text-brand-400 flex items-center gap-1">
                    <span className="text-gray-400 font-normal text-[10px]">User:</span>
                    {order.customer?.name || order.customerName}
                </div>
            )}

            <ul className="text-sm text-gray-600 space-y-2 mb-3 dark:text-gray-400">
                {order.items?.map((item, i) => (
                    <li key={i} className="flex flex-col">
                        <div className="font-medium text-gray-800 dark:text-gray-200">
                            {item.quantity}x {item.menuItem?.name || "Item"}
                        </div>
                        {item.variantName && (
                            <div className="text-xs text-brand-600 dark:text-brand-400 pl-4">
                                Variant: {item.variantName}
                            </div>
                        )}
                        {item.addons && item.addons.length > 0 && (
                            <div className="text-xs text-gray-500 pl-4">
                                + {item.addons.map(a => a.name).join(', ')}
                            </div>
                        )}
                        {item.notes && (
                            <div className="text-xs text-orange-500 italic pl-4">
                                "{item.notes}"
                            </div>
                        )}
                    </li>
                ))}
            </ul>
            <div className="flex flex-col gap-1 mb-3 pt-2 border-t border-dashed border-gray-100 dark:border-gray-700">
                <div className="flex justify-between text-xs text-gray-500">
                    <span>Subtotal</span>
                    <Price amount={order.subTotal || (order.totalAmount - (order.taxAmount || 0))} />
                </div>
                {Number(order.taxAmount) > 0 && (
                    <div className="flex justify-between text-xs text-gray-500">
                        <span>Tax ({Number(order.taxRate)}%)</span>
                        <Price amount={order.taxAmount} />
                    </div>
                )}
                <div className="flex justify-between items-center mt-1">
                    <span className="text-xs font-bold text-gray-500 uppercase">Total</span>
                    <span className="font-bold text-lg text-brand-600 dark:text-brand-400"><Price amount={order.totalAmount} /></span>
                </div>
            </div>
            <div className="flex flex-wrap justify-end gap-2 text-xs font-bold">
                {order.status === 'PENDING' && (
                    <button
                        onClick={() => handleStatusChange(order.id, 'PREPARING')}
                        className="text-yellow-600 hover:text-yellow-700 flex items-center gap-1 bg-yellow-50 px-2 py-1 rounded"
                    >
                        Start Cooking <FaArrowRight />
                    </button>
                )}
                {order.status === 'PREPARING' && (
                    <button
                        onClick={() => handleStatusChange(order.id, 'READY')}
                        className="text-blue-600 hover:text-blue-700 flex items-center gap-1 bg-blue-50 px-2 py-1 rounded"
                    >
                        Mark Ready <FaCheckCircle />
                    </button>
                )}
                {order.status === 'READY' && (
                    <button
                        onClick={() => handleStatusChange(order.id, 'SERVED')}
                        className="text-green-600 hover:text-green-700 flex items-center gap-1 bg-green-50 px-2 py-1 rounded"
                    >
                        Mark Served <FaUtensils />
                    </button>
                )}

                {/* SERVED Status Logic */}
                {order.status === 'SERVED' && (
                    <>
                        {currentRole === 'staff' ? (
                            <div className="flex gap-1 w-full justify-end">
                                <button
                                    onClick={() => {
                                        setSelectedOrder(order);
                                        setPaymentModalOpen(true); // Open modal just to show QR
                                    }}
                                    className="text-blue-600 hover:text-blue-700 flex items-center gap-1 bg-blue-50 px-2 py-1 rounded border border-blue-100"
                                >
                                    <FaQrcode /> Show QR
                                </button>
                                <button
                                    onClick={() => handleStatusChange(order.id, 'PAYMENT_PROCESSING')}
                                    className="text-purple-600 hover:text-purple-700 flex items-center gap-1 bg-purple-50 px-2 py-1 rounded animate-pulse border border-purple-100"
                                >
                                    Request Approval <FaMoneyBillWave />
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => {
                                    setSelectedOrder(order);
                                    setPaymentModalOpen(true);
                                }}
                                className="text-purple-600 hover:text-purple-700 flex items-center gap-1 bg-purple-50 px-2 py-1 rounded"
                            >
                                Collect Payment <FaMoneyBillWave />
                            </button>
                        )}
                    </>
                )}

                {/* PAYMENT_PROCESSING Status Logic */}
                {order.status === 'PAYMENT_PROCESSING' && (
                    <>
                        {currentRole === 'staff' ? (
                            <span className="text-gray-500 bg-gray-100 px-2 py-1 rounded cursor-not-allowed flex items-center gap-1">
                                <FaRegClock /> Waiting Approval...
                            </span>
                        ) : (
                            <div className="flex gap-2">
                                <button
                                    onClick={() => handleStatusChange(order.id, 'SERVED')}
                                    className="text-red-500 bg-red-50 hover:bg-red-100 px-2 py-1 rounded"
                                    title="Reject/Undo"
                                >
                                    ✕
                                </button>
                                <button
                                    onClick={() => {
                                        setSelectedOrder(order);
                                        setPaymentModalOpen(true);
                                    }}
                                    className="text-green-600 bg-green-100 hover:bg-green-200 px-2 py-1 rounded flex gap-1 items-center shadow-sm"
                                >
                                    Approve <FaCheckCircle />
                                </button>
                            </div>
                        )}
                    </>
                )}

                {/* Cancel Option - Always available for Restaurant, hidden for Payment Processing unless rejected first */}
                {order.status !== 'COMPLETED' && order.status !== 'CANCELLED' && order.status !== 'PAYMENT_PROCESSING' && (
                    <button
                        onClick={() => {
                            Swal.fire({
                                title: 'Cancel Order?',
                                text: "Are you sure? This cannot be undone.",
                                icon: 'warning',
                                showCancelButton: true,
                                confirmButtonColor: '#d33',
                                cancelButtonColor: '#3085d6',
                                confirmButtonText: 'Yes, cancel it!'
                            }).then((result) => {
                                if (result.isConfirmed) {
                                    handleStatusChange(order.id, 'CANCELLED');
                                }
                            });
                        }}
                        className="text-red-600 hover:text-red-700 flex items-center gap-1 bg-red-50 px-2 py-1 rounded"
                    >
                        Cancel
                    </button>
                )}
            </div>
        </div>
    );

    const Column = ({ title, statuses, color, icon }) => {
        // Handle both single status (legacy/simple) and array of statuses
        const statusList = Array.isArray(statuses) ? statuses : [statuses || status];
        const columnOrders = filteredOrders.filter(o => statusList.includes(o.status));

        return (
            <div className="bg-gray-50 rounded-2xl p-4 dark:bg-gray-800/50 h-full">
                <div className={`flex items-center gap-2 mb-4 pb-2 border-b border-gray-200 dark:border-gray-700 ${color}`}>
                    {icon}
                    <h3 className="font-bold uppercase tracking-wider text-sm">{title}</h3>
                    <span className="ml-auto bg-white px-2 py-0.5 rounded-full text-xs shadow-sm dark:bg-gray-700">
                        {columnOrders.length}
                    </span>
                </div>
                <div className="min-h-[200px]">
                    {columnOrders.map(order => (
                        <OrderCard key={order.id} order={order} />
                    ))}
                    {columnOrders.length === 0 && (
                        <div className="text-center py-8 text-gray-400 text-sm">No orders</div>
                    )}
                </div>
            </div>
        );
    };

    const [activeTab, setActiveTab] = useState('PENDING');

    const TABS = [
        { id: 'PENDING', label: 'New', color: 'bg-orange-500' },
        { id: 'PREPARING', label: 'Cooking', color: 'bg-yellow-500' },
        { id: 'READY', label: 'Ready', color: 'bg-blue-500' },
        { id: 'SERVED', label: 'Served', color: 'bg-green-500' },
    ];

    return (
        <div>
            <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
                <PageHeader title="Live Orders" subtitle="Manage kitchen workflow (FIFO)." icon={<FaFire />} />

                {/* Mobile Tabs */}
                <div className="flex flex-wrap md:hidden w-full gap-2">
                    {TABS.map(tab => (
                        <button
                            key={tab.id}
                            onClick={() => setActiveTab(tab.id)}
                            className={`flex-1 py-2 px-3 rounded-lg text-xs font-bold whitespace-nowrap transition-colors flex justify-center items-center gap-1 ${activeTab === tab.id
                                ? 'bg-brand-600 text-white shadow-sm'
                                : 'bg-white text-gray-600 border border-gray-200'
                                }`}
                        >
                            {tab.label}
                            <span className={`ml-1 px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === tab.id ? 'bg-white/20' : 'bg-gray-100 text-gray-500'}`}>
                                {tab.id === 'SERVED'
                                    ? filteredOrders.filter(o => ['SERVED', 'PAYMENT_PROCESSING'].includes(o.status)).length
                                    : filteredOrders.filter(o => o.status === tab.id).length
                                }
                            </span>
                        </button>
                    ))}
                </div>

                {/* Search Bar */}
                <div className="relative w-full md:w-64">
                    <input
                        type="text"
                        placeholder="Search Active Orders..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="w-full pl-10 pr-4 py-2 bg-white border border-gray-200 rounded-lg focus:ring-2 focus:ring-brand-500 outline-none text-sm"
                    />
                    <FaArrowRight className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 rotate-180" />
                </div>
            </div>

            {/* Live Orders Grid - Desktop: All Columns, Mobile: Active Tab Only */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 pb-4">
                {/* New */}
                <div className={`${activeTab === 'PENDING' ? 'block' : 'hidden'} md:block`}>
                    <Column title="New" statuses={['PENDING']} color="text-orange-500" icon={<FaRegClock />} />
                </div>

                {/* Cooking */}
                <div className={`${activeTab === 'PREPARING' ? 'block' : 'hidden'} md:block`}>
                    <Column title="Cooking" statuses={['PREPARING']} color="text-yellow-500" icon={<FaFire />} />
                </div>

                {/* Ready */}
                <div className={`${activeTab === 'READY' ? 'block' : 'hidden'} md:block`}>
                    <Column title="Ready" statuses={['READY']} color="text-blue-500" icon={<FaUtensils />} />
                </div>

                {/* Served */}
                <div className={`${activeTab === 'SERVED' ? 'block' : 'hidden'} md:block`}>
                    <Column title="Served / Payment" statuses={['SERVED', 'PAYMENT_PROCESSING']} color="text-green-500" icon={<FaCheckCircle />} />
                </div>
            </div>

            {/* Order Details Modal */}
            {detailsModalOpen && selectedOrder && (
                <OrderDetailsModal
                    order={selectedOrder}
                    onClose={() => {
                        setDetailsModalOpen(false);
                        setSelectedOrder(null);
                    }}
                />
            )}

            {/* Payment Modal */}
            {paymentModalOpen && selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-scale-in">
                        <div className="p-6 text-center">
                            <h2 className="text-2xl font-bold text-gray-800 mb-2">Collect Payment</h2>
                            <p className="text-gray-500 mb-6">Order #{selectedOrder.idx || selectedOrder.id.substring(0, 6)}</p>

                            <div className="bg-gray-50 rounded-xl p-4 mb-6">
                                <p className="text-sm text-gray-500 mb-1">Total Amount</p>
                                <p className="text-3xl font-bold text-brand-600">
                                    <Price amount={selectedOrder.totalAmount} />
                                </p>
                            </div>

                            {/* QR Code Section */}
                            {(restaurant?.paymentQrImage || restaurant?.upiId) && (
                                <div className="mb-6">
                                    {restaurant.paymentQrImage && (
                                        <div className="w-48 h-48 mx-auto bg-white p-2 rounded-xl shadow-sm border border-gray-100 mb-3">
                                            <img src={restaurant.paymentQrImage} alt="Payment QR" className="w-full h-full object-contain" />
                                        </div>
                                    )}
                                    {restaurant.upiId && (
                                        <div className="text-sm font-medium text-gray-800 bg-gray-100 py-2 px-4 rounded-lg inline-block">
                                            UPI: {restaurant.upiId}
                                        </div>
                                    )}
                                </div>
                            )}

                            <div className="grid grid-cols-2 gap-4">
                                <Button
                                    variant="secondary"
                                    onClick={() => setPaymentModalOpen(false)}
                                    className="w-full"
                                >
                                    Cancel
                                </Button>
                                <Button
                                    onClick={() => handleStatusChange(selectedOrder.id, 'COMPLETED')}
                                    className="w-full"
                                >
                                    Confirm Paid
                                </Button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
