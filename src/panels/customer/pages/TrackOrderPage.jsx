import React, { useState, useEffect } from 'react';
import Price from '../../../components/common/Price';
import { useNavigate, useParams } from 'react-router-dom';
import { useCustomer } from '../context/CustomerContext';
import { identifyCustomer, trackOrder, getCustomerOrders } from '../services/customerService';
import Button from '../../../components/ui/button/Button';
import Input from '../../../components/form/input/Input';
import Label from '../../../components/form/Label';
import { FaSearch, FaHistory, FaArrowLeft, FaReceipt, FaClock, FaChevronRight } from 'react-icons/fa';
import Swal from 'sweetalert2';

export default function TrackOrderPage() {
    const { restaurant, setCustomer, customer } = useCustomer();
    const navigate = useNavigate();
    const { tableId } = useParams();

    const [activeTab, setActiveTab] = useState('phone'); // 'my-orders', 'phone', 'id'
    const [phone, setPhone] = useState('');
    const [orderId, setOrderId] = useState('');
    const [loading, setLoading] = useState(false);

    // History State
    const [historyOrders, setHistoryOrders] = useState([]);
    const [loadingHistory, setLoadingHistory] = useState(false);

    useEffect(() => {
        if (customer && !customer.isGuest) {
            setActiveTab('my-orders');
            fetchHistory();
        } else {
            setActiveTab('phone');
        }
    }, [customer]);

    const fetchHistory = async () => {
        if (!customer || !restaurant) return;
        setLoadingHistory(true);
        try {
            const data = await getCustomerOrders(restaurant.id, customer.id);
            setHistoryOrders(data);
        } catch (error) {
            console.error("Failed to fetch history", error);
        } finally {
            setLoadingHistory(false);
        }
    };

    const handleTrackByPhone = async (e) => {
        e.preventDefault();
        if (!phone) return;
        setLoading(true);
        try {
            // Identify customer first to get ID
            const cust = await identifyCustomer(restaurant.id, { phone });
            setCustomer(cust);
            // Switch to history tab
            setActiveTab('my-orders');
            // Fetch history will be triggered by useEffect or we call it here
            // useEffect depends on [customer], so it should trigger
        } catch (error) {
            console.error("Failed to identify", error);
            Swal.fire("Error", "Could not find customer with this number.", "error");
        } finally {
            setLoading(false);
        }
    };

    const handleTrackById = async (e) => {
        e.preventDefault();
        if (!orderId) return;
        setLoading(true);
        try {
            // Verify order exists first
            const order = await trackOrder(orderId);
            // Redirect to specific order tracking
            navigate(`../order/${order.idx}`, { relative: 'path' });
        } catch (error) {
            console.error("Order not found", error);
            Swal.fire("Error", "Order not found. Please check the ID.", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 min-h-screen bg-gray-50 pb-24">
            <div className="flex items-center gap-3 mb-6">
                <button onClick={() => navigate('../t/' + tableId)} className="p-2 rounded-full hover:bg-gray-100">
                    <FaArrowLeft />
                </button>
                <h1 className="text-xl font-bold">Track Order</h1>
            </div>

            {/* Tabs */}
            <div className="bg-white rounded-xl shadow-sm p-1 border border-brand-100 mb-6 flex overflow-x-auto">
                {(customer && !customer.isGuest) && (
                    <button
                        onClick={() => setActiveTab('my-orders')}
                        className={`flex-1 min-w-[100px] py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${activeTab === 'my-orders' ? 'bg-brand-500 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
                    >
                        My Orders
                    </button>
                )}
                <button
                    onClick={() => setActiveTab('phone')}
                    className={`flex-1 min-w-[100px] py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${activeTab === 'phone' ? 'bg-brand-500 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                    By Phone
                </button>
                <button
                    onClick={() => setActiveTab('id')}
                    className={`flex-1 min-w-[100px] py-2.5 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${activeTab === 'id' ? 'bg-brand-500 text-white shadow-md' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                    By Order ID
                </button>
            </div>

            {/* Content */}
            <div className="animate-fade-in">
                {activeTab === 'my-orders' && (
                    <div className="space-y-4">
                        <div className="bg-brand-50 p-4 rounded-xl border border-brand-100 mb-4 flex justify-between items-center">
                            <div>
                                <p className="text-xs text-brand-600 font-bold uppercase">Logged in as</p>
                                <p className="font-bold text-gray-800">{customer?.name || 'Customer'}</p>
                                <p className="text-sm text-gray-600">{customer?.phone}</p>
                            </div>
                            <button onClick={() => setCustomer(null)} className="text-xs text-red-500 font-bold hover:underline">
                                Logout
                            </button>
                        </div>

                        {loadingHistory ? (
                            <div className="text-center py-10 text-gray-500">Loading orders...</div>
                        ) : historyOrders.length === 0 ? (
                            <div className="text-center py-10 text-gray-400">
                                <FaReceipt size={32} className="mx-auto mb-2 opacity-50" />
                                <p>No past orders found.</p>
                            </div>
                        ) : (
                            historyOrders.map(order => (
                                <div
                                    key={order.id}
                                    onClick={() => navigate(`../order/${order.idx}`, { relative: 'path' })}
                                    className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 active:scale-[0.98] transition-transform cursor-pointer"
                                >
                                    <div className="flex justify-between items-start mb-3">
                                        <div>
                                            <div className="flex items-center gap-2">
                                                <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${order.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                                                    order.status === 'CANCELLED' ? 'bg-red-100 text-red-700' :
                                                        'bg-yellow-100 text-yellow-700'
                                                    }`}>
                                                    {order.status}
                                                </span>
                                                <span className="text-xs text-gray-400">#{order.idx}</span>
                                            </div>
                                            <div className="flex items-center gap-1 text-xs text-gray-400 mt-1">
                                                <FaClock size={10} />
                                                <span>{new Date(order.createdAt).toLocaleString()}</span>
                                            </div>
                                        </div>

                                        <span className="font-bold text-gray-800"><Price amount={order.totalAmount} /></span>
                                    </div>

                                    <div className="text-sm text-gray-600 line-clamp-1 mb-2">
                                        {order.items.map(i => `${i.quantity}x ${i.menuItem?.name}`).join(', ')}
                                    </div>

                                    <div className="flex justify-end">
                                        <span className="text-brand-600 text-xs font-bold flex items-center gap-1">
                                            View Details <FaChevronRight size={10} />
                                        </span>
                                    </div>
                                </div>
                            ))
                        )}
                    </div>
                )}

                {activeTab === 'phone' && (
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <form onSubmit={handleTrackByPhone} className="space-y-4">
                            <div className="text-center mb-6">
                                <div className="w-16 h-16 bg-brand-50 text-brand-500 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <FaHistory size={24} />
                                </div>
                                <h2 className="font-bold text-gray-800">Check History</h2>
                                <p className="text-gray-500 text-sm">Enter your number to view past orders</p>
                            </div>

                            <div>
                                <Label htmlFor="phone">Mobile Number</Label>
                                <Input
                                    id="phone"
                                    type="tel"
                                    placeholder="e.g. 9876543210"
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    className="mt-1"
                                />
                            </div>
                            <Button type="submit" disabled={loading} className="w-full py-3 rounded-xl mt-4">
                                {loading ? 'Checking...' : 'View History'}
                            </Button>
                        </form>
                    </div>
                )}

                {activeTab === 'id' && (
                    <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
                        <form onSubmit={handleTrackById} className="space-y-4">
                            <div className="text-center mb-6">
                                <div className="w-16 h-16 bg-blue-50 text-blue-500 rounded-full flex items-center justify-center mx-auto mb-3">
                                    <FaSearch size={24} />
                                </div>
                                <h2 className="font-bold text-gray-800">Track Single Order</h2>
                                <p className="text-gray-500 text-sm">Enter Order ID from your receipt</p>
                            </div>

                            <div>
                                <Label htmlFor="orderId">Order ID</Label>
                                <Input
                                    id="orderId"
                                    type="text"
                                    placeholder="e.g. clr..."
                                    value={orderId}
                                    onChange={(e) => setOrderId(e.target.value)}
                                    className="mt-1"
                                />
                            </div>
                            <Button type="submit" disabled={loading} className="w-full py-3 rounded-xl mt-4">
                                {loading ? 'Tracking...' : 'Track Order'}
                            </Button>
                        </form>
                    </div>
                )}
            </div>
        </div >
    );
}
