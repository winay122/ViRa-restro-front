import React, { useState, useEffect } from "react";
import PageHeader from "../../components/shared/PageHeader";
import { getOrders, updateOrderStatus } from "../../services/orderService";
import { getRestaurant } from "../../services/restaurantService";
import { initSocket } from "../../../../utils/socket";
import { useAuth } from "../../../../contexts/AuthContext";
import Swal from "sweetalert2";
import { FaFire, FaCheckCircle, FaClock, FaUtensils, FaEye, FaQrcode, FaArrowRight, FaMoneyBillWave } from "react-icons/fa";
import OrderDetailsModal from "../../components/orders/OrderDetailsModal";
import Price from "../../../../components/common/Price";

export default function KitchenView() {
    const [orders, setOrders] = useState([]);
    const { restaurantUser } = useAuth();
    const restaurantId = restaurantUser?.restaurantId || restaurantUser?.id;
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [detailsModalOpen, setDetailsModalOpen] = useState(false);

    useEffect(() => {
        if (Notification.permission !== 'granted') {
            Notification.requestPermission();
        }

        fetchActiveOrders();

        let socket;
        if (restaurantId) {
            socket = initSocket(localStorage.getItem('vira_token'));
            socket.emit('join_restaurant', restaurantId);

            const handleNewOrder = (newOrder) => {
                // Notifications handled globally
                setOrders(prev => {
                    if (prev.find(o => o.id === newOrder.id)) return prev;
                    return [...prev, newOrder]; // Append for Kitchen View
                });
            };

            const handleStatusUpdate = (updatedOrder) => {
                setOrders(prev => {
                    // Remove if Completed or Cancelled
                    // Keep SERVED for payment flow
                    if (['COMPLETED', 'CANCELLED'].includes(updatedOrder.status)) {
                        return prev.filter(o => o.id !== updatedOrder.id);
                    }
                    // Helper to check if order exists
                    const exists = prev.find(o => o.id === updatedOrder.id);
                    if (!exists && ['PENDING', 'PREPARING', 'READY', 'SERVED', 'PAYMENT_PROCESSING'].includes(updatedOrder.status)) {
                        return [...prev, updatedOrder];
                    }
                    return prev.map(o => o.id === updatedOrder.id ? updatedOrder : o);
                });
            };

            socket.on('new-order', handleNewOrder);
            socket.on('order-status-updated', handleStatusUpdate);

            return () => {
                socket.off('new-order', handleNewOrder);
                socket.off('order-status-updated', handleStatusUpdate);
            };
        }

        const interval = setInterval(fetchActiveOrders, 30000);
        return () => {
            clearInterval(interval);
            if (socket) {
                socket.off('new-order');
                socket.off('order-status-updated');
            }
        };
    }, [restaurantId]);

    const fetchActiveOrders = async () => {
        try {
            // Fetch including SERVED and PAYMENT_PROCESSING
            const res = await getOrders({ sortOrder: 'asc', limit: 100, mode: 'live' });
            // Filter client side
            const active = (res.data || []).filter(o => ['PENDING', 'PREPARING', 'READY', 'SERVED', 'PAYMENT_PROCESSING'].includes(o.status));
            setOrders(active);
        } catch (error) {
            console.error("Failed to fetch kitchen orders", error);
        }
    };

    const handleStatusChange = async (orderId, newStatus) => {
        try {
            await updateOrderStatus(orderId, newStatus);
            setOrders(prev => {
                // If Completed or Cancelled, remove
                if (['COMPLETED', 'CANCELLED'].includes(newStatus)) {
                    return prev.filter(o => o.id !== orderId);
                }
                // Otherwise just update status
                return prev.map(o => o.id === orderId ? { ...o, status: newStatus } : o);
            });
        } catch (error) {
            console.error(error);
            Swal.fire("Error", "Failed to update status", "error");
        }
    };

    // ... getElapsedTime ...

    const getElapsedTime = (dateString) => {
        const start = new Date(dateString);
        const now = new Date();
        const diff = Math.floor((now - start) / 60000); // minutes
        return `${diff} mins`;
    };

    // --- SEARCH & FILTER ---
    const [searchQuery, setSearchQuery] = useState("");
    const [activeTab, setActiveTab] = useState("ALL");
    const [paymentModalOpen, setPaymentModalOpen] = useState(false);
    const [restaurant, setRestaurant] = useState(null);

    useEffect(() => {
        if (restaurantId) {
            getRestaurant(restaurantId)
                .then(res => setRestaurant(res.data || res))
                .catch(err => console.error(err));
        }
    }, [restaurantId]);

    // Filter Logic
    const filteredOrders = orders.filter(order => {
        // 1. Status Filter
        if (activeTab !== "ALL") {
            if (activeTab === 'SERVED') {
                // Include PAYMENT_PROCESSING in SERVED tab for Staff logic
                return ['SERVED', 'PAYMENT_PROCESSING'].includes(order.status);
            }
            return order.status === activeTab;
        }

        // 2. Search Filter
        if (!searchQuery) return true;

        const q = searchQuery.toLowerCase();
        const orderId = (order.idx || order.id).toString().toLowerCase();
        const customerName = (order.customer?.name || "").toLowerCase();
        const tableName = (order.table?.name || "").toLowerCase();

        return orderId.includes(q) || (customerName !== 'guest' && customerName.includes(q)) || tableName.includes(q);
    });

    const TABS = [
        { id: "ALL", label: "All" },
        { id: "PENDING", label: "Pending", color: "bg-yellow-500" },
        { id: "PREPARING", label: "Cooking", color: "bg-orange-500" },
        { id: "READY", label: "Ready", color: "bg-green-500" },
        { id: "SERVED", label: "Served", color: "bg-blue-600" },
    ];

    return (
        <div className="pb-20 md:pb-0 font-sans">
            {/* Sticky Header: Compact on Mobile, clean on Desktop */}
            <div className="sticky top-0 z-20 bg-gray-100 dark:bg-gray-900 pb-3 pt-2 -mt-2 shadow-sm md:shadow-none transition-all">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 md:gap-6">

                    {/* Header Title */}
                    <div className="flex items-center justify-between">
                        <div>
                            <h1 className="text-xl md:text-2xl font-bold text-gray-800 dark:text-white flex items-center gap-2">
                                <FaFire className="text-orange-500" /> KDS
                                <span className="hidden md:inline"> - Kitchen Display</span>
                            </h1>
                            <p className="text-xs text-gray-500 hidden md:block">Live feed for chefs</p>
                        </div>
                        {/* Mobile Status Badge */}
                        <div className="md:hidden text-xs bg-white dark:bg-gray-800 px-2 py-1 rounded-full border border-gray-200 dark:border-gray-700">
                            {filteredOrders.length} Orders
                        </div>
                    </div>

                    <div className="flex flex-col md:flex-row gap-2 md:gap-4 flex-1 justify-end">
                        {/* Search Bar */}
                        <div className="relative w-full md:w-64 lg:w-80">
                            <input
                                type="text"
                                placeholder="Search..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                className="w-full pl-9 pr-8 py-2 md:py-2.5 rounded-lg border border-gray-300 dark:border-gray-700 bg-white dark:bg-gray-800 text-sm focus:ring-2 focus:ring-brand-500 shadow-sm"
                            />
                            <div className="absolute left-3 top-2.5 md:top-3 text-gray-400">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                                </svg>
                            </div>
                            {searchQuery && (
                                <button
                                    onClick={() => setSearchQuery('')}
                                    className="absolute right-2 top-2 md:top-2.5 text-gray-400 hover:text-gray-600 p-0.5"
                                >
                                    ✕
                                </button>
                            )}
                        </div>

                        {/* Status Tabs */}
                        <div className="flex flex-wrap md:flex-nowrap gap-2">
                            {TABS.map(tab => (
                                <button
                                    key={tab.id}
                                    onClick={() => setActiveTab(tab.id)}
                                    className={`
                                        flex-1 md:flex-none whitespace-nowrap px-3 py-2 rounded-lg font-bold text-xs md:text-sm transition-all flex items-center justify-center gap-2
                                        ${activeTab === tab.id
                                            ? 'bg-brand-600 text-white shadow-sm'
                                            : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-50 border border-gray-200 dark:border-gray-700'}
                                    `}
                                >
                                    {tab.label}
                                    {tab.id !== "ALL" && orders.filter(o => o.status === tab.id).length > 0 && (
                                        <span className={`px-1.5 py-0.5 rounded-full text-[10px] ${activeTab === tab.id ? 'bg-white/20 text-white' : 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-300'}`}>
                                            {orders.filter(o => o.status === tab.id).length}
                                        </span>
                                    )}
                                </button>
                            ))}
                        </div>
                    </div>
                </div>
            </div>

            {filteredOrders.length === 0 && (
                <div className="text-center py-12 md:py-20 bg-gray-50 dark:bg-gray-800/50 rounded-xl border border-dashed border-gray-300 dark:border-gray-700 mt-4">
                    <h2 className="text-lg md:text-xl font-bold text-gray-400">No active orders</h2>
                    <p className="text-sm text-gray-500">Kitchen is clear!</p>
                </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4 md:gap-6 mt-2">
                {filteredOrders.map(order => (
                    <div
                        key={order.id}
                        className={`border rounded-xl p-4 md:p-5 shadow-sm relative flex flex-col h-full bg-white dark:bg-gray-800 transition-all ${order.status === 'PENDING'
                            ? 'border-l-4 border-l-yellow-400 dark:border-gray-700'
                            : order.status === 'PREPARING'
                                ? 'border-l-4 border-l-orange-500 dark:border-gray-700'
                                : 'border-l-4 border-l-green-500 dark:border-gray-700'
                            }`}
                    >
                        {/* Card Header: Compact */}
                        <div className="flex justify-between items-start mb-3 pb-3 border-b border-gray-100 dark:border-gray-700">
                            <div>
                                <div className="flex items-center gap-2">
                                    <span className="text-xl md:text-2xl font-black text-gray-800 dark:text-white">
                                        #{order.idx || order.id.substring(0, 4)}
                                    </span>
                                    <span className={`text-[10px] md:text-xs font-bold uppercase tracking-wider px-1.5 py-0.5 rounded border ${order.status === 'PENDING' ? 'bg-yellow-50 text-yellow-700 border-yellow-200' :
                                        order.status === 'PREPARING' ? 'bg-orange-50 text-orange-700 border-orange-200' :
                                            'bg-green-50 text-green-700 border-green-200'
                                        }`}>
                                        {order.status}
                                    </span>
                                </div>
                                <div className="text-sm font-bold text-gray-600 dark:text-gray-300 mt-0.5">
                                    {order.table?.name || "Takeaway"}
                                </div>
                                {((order.customer?.name || order.customerName) && (order.customer?.name || order.customerName).toLowerCase() !== 'guest') && (
                                    <div className="text-xs font-bold text-brand-600 mt-0.5 truncate max-w-[120px]">
                                        <span className="text-gray-400 font-normal text-[10px]">User: </span>
                                        {order.customer?.name || order.customerName}
                                    </div>
                                )}
                            </div>
                            <div className="flex flex-col items-end gap-2">
                                <span className="text-xs font-bold text-red-500 bg-red-50 dark:bg-red-900/20 px-2 py-1 rounded flex items-center gap-1">
                                    <FaClock size={10} /> {getElapsedTime(order.createdAt)}
                                </span>
                                <button
                                    onClick={() => {
                                        setSelectedOrder(order);
                                        setDetailsModalOpen(true);
                                    }}
                                    className="text-gray-400 hover:text-brand-600 transition-colors"
                                >
                                    <FaEye size={16} />
                                </button>
                            </div>
                        </div>

                        {/* Items List: Smaller text on mobile */}
                        <ul className="space-y-2 mb-4 flex-1">
                            {order.items?.map((item, i) => (
                                <li key={i} className="text-sm md:text-base font-bold text-gray-700 dark:text-gray-200 flex items-start gap-2 leading-tight">
                                    <span className="text-gray-300 text-xs mt-0.5">•</span>
                                    <div className="flex-1">
                                        <span>{item.quantity}x {item.menuItem?.name}</span>
                                        {item.variantName && <span className="text-xs text-brand-600 font-bold block">Var: {item.variantName}</span>}
                                        {item.addons?.length > 0 && (
                                            <div className="text-xs text-gray-500">
                                                + {item.addons.map(a => a.name).join(", ")}
                                            </div>
                                        )}
                                        {item.notes && <span className="text-xs text-orange-600 block italic">"{item.notes}"</span>}
                                    </div>
                                </li>
                            ))}
                        </ul>

                        {/* Action Status Button */}
                        <div className="mt-auto pt-2">
                            {order.status === 'PENDING' && (
                                <button
                                    onClick={() => handleStatusChange(order.id, 'PREPARING')}
                                    className="w-full bg-yellow-500 hover:bg-yellow-600 text-white font-bold py-2 md:py-2.5 rounded-lg shadow-sm text-sm flex justify-center items-center gap-2 transition-transform active:scale-95"
                                >
                                    <FaFire size={14} /> Cooking
                                </button>
                            )}
                            {order.status === 'PREPARING' && (
                                <button
                                    onClick={() => handleStatusChange(order.id, 'READY')}
                                    className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 md:py-2.5 rounded-lg shadow-sm text-sm flex justify-center items-center gap-2 transition-transform active:scale-95"
                                >
                                    <FaCheckCircle size={14} /> Ready
                                </button>
                            )}
                            {order.status === 'READY' && (
                                <button
                                    onClick={() => handleStatusChange(order.id, 'SERVED')}
                                    className="w-full bg-green-600 hover:bg-green-700 text-white font-bold py-2 md:py-2.5 rounded-lg shadow-sm text-sm flex justify-center items-center gap-2 transition-transform active:scale-95"
                                >
                                    <FaUtensils size={14} /> Served
                                </button>
                            )}
                            {/* SERVED / PAYMENT FLOW for Staff */}
                            {(order.status === 'SERVED' || order.status === 'PAYMENT_PROCESSING') && (
                                <div className="flex gap-2">
                                    <button
                                        onClick={() => {
                                            setSelectedOrder(order);
                                            setPaymentModalOpen(true);
                                        }}
                                        className="flex-1 bg-blue-600 hover:bg-blue-700 text-white font-bold py-2 rounded-lg shadow-sm text-sm flex justify-center items-center gap-2"
                                    >
                                        <FaEye size={14} /> Show QR
                                    </button>
                                    {order.status === 'PAYMENT_PROCESSING' ? (
                                        <button disabled className="flex-1 bg-gray-300 text-gray-600 font-bold py-2 rounded-lg cursor-not-allowed text-xs flex justify-center items-center">
                                            Waiting...
                                        </button>
                                    ) : (
                                        <button
                                            onClick={() => handleStatusChange(order.id, 'PAYMENT_PROCESSING')}
                                            className="flex-1 bg-purple-600 hover:bg-purple-700 text-white font-bold py-2 rounded-lg shadow-sm text-sm flex justify-center items-center gap-2 animate-pulse"
                                        >
                                            <FaCheckCircle size={14} /> Request
                                        </button>
                                    )}
                                </div>
                            )}
                        </div>
                    </div>
                ))}
            </div>

            {detailsModalOpen && selectedOrder && (
                <OrderDetailsModal
                    order={selectedOrder}
                    onClose={() => {
                        setDetailsModalOpen(false);
                        setSelectedOrder(null);
                    }}
                />
            )}

            {/* Payment Modal for Kitchen View (Staff) */}
            {paymentModalOpen && selectedOrder && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4">
                    <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm overflow-hidden p-6 animate-scale-in">
                        <div className="text-center">
                            <h2 className="text-xl font-bold text-gray-800 mb-1">Collect Payment</h2>
                            <p className="text-sm text-gray-500 mb-4">Order #{selectedOrder.idx || selectedOrder.id.substring(0, 4)}</p>

                            <div className="bg-gray-50 p-4 rounded-xl mb-4">
                                <p className="text-xs text-gray-500 uppercase font-bold">Total Amount</p>
                                <p className="text-3xl font-bold text-brand-600"><Price amount={selectedOrder.totalAmount} /></p>
                            </div>

                            {(restaurant?.paymentQrImage || restaurant?.upiId) ? (
                                <div className="mb-6">
                                    {restaurant.paymentQrImage && (
                                        <div className="w-48 h-48 mx-auto bg-white p-2 rounded-xl shadow-sm border border-gray-100 mb-2">
                                            <img src={restaurant.paymentQrImage} alt="QR Code" className="w-full h-full object-contain" />
                                        </div>
                                    )}
                                    {restaurant.upiId && <div className="text-sm font-bold text-gray-800 bg-gray-100 py-1 px-3 rounded inline-block">{restaurant.upiId}</div>}
                                </div>
                            ) : (
                                <div className="text-gray-400 text-sm mb-6">No QR Code configured</div>
                            )}

                            <button onClick={() => setPaymentModalOpen(false)} className="w-full bg-gray-200 hover:bg-gray-300 text-gray-800 font-bold py-3 rounded-xl transition-colors">
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
