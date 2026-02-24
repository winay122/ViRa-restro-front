import React, { useEffect, useState } from 'react';
import Price from '../../../components/common/Price';
import { useNavigate, useParams } from 'react-router-dom';
import { useCustomer } from '../context/CustomerContext';
import { getCustomerOrders } from '../services/customerService';
import { FaArrowLeft, FaReceipt, FaClock, FaChevronRight } from 'react-icons/fa';
import Button from '../../../components/ui/button/Button';

export default function CustomerHistory() {
    const { restaurant, customer } = useCustomer();
    const navigate = useNavigate();
    const { tableId } = useParams();
    const [orders, setOrders] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        if (restaurant && customer) {
            fetchHistory();
        } else if (!customer) {
            // If no customer in context, redirect to track page to login
            navigate('../track', { relative: 'path', replace: true });
        }
    }, [restaurant, customer]);

    const fetchHistory = async () => {
        try {
            const data = await getCustomerOrders(restaurant.id, customer.id);
            setOrders(data);
        } catch (error) {
            console.error("Failed to fetch history", error);
        } finally {
            setLoading(false);
        }
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading history...</div>;

    return (
        <div className="p-4 pb-20 min-h-screen bg-gray-50">
            <div className="flex items-center gap-3 mb-6">
                <button onClick={() => navigate('../t/' + tableId)} className="p-2 rounded-full hover:bg-gray-100">
                    <FaArrowLeft />
                </button>
                <div>
                    <h1 className="text-xl font-bold">My Orders</h1>
                    <p className="text-xs text-gray-500">Welcome back, {customer?.name || 'Guest'}</p>
                </div>
            </div>

            {orders.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-gray-400">
                    <FaReceipt size={48} className="mb-4 opacity-50" />
                    <p>No past orders found.</p>
                    <Button onClick={() => navigate('../t/' + tableId)} className="mt-6" variant="outline">
                        Start Ordering
                    </Button>
                </div>
            ) : (
                <div className="space-y-4">
                    {orders.map(order => (
                        <div
                            key={order.id}
                            onClick={() => navigate(`../order/${order.idx}`, { relative: 'path' })}
                            className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 active:scale-[0.98] transition-transform cursor-pointer"
                        >
                            <div className="flex justify-between items-start mb-3">
                                <div>
                                    <div className="flex items-center gap-2">
                                        <span className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider ${order.status === 'COMPLETED' ? 'bg-green-100 text-green-700' :
                                                order.status === 'SERVED' ? 'bg-purple-100 text-purple-700' :
                                                    order.status === 'READY' ? 'bg-blue-100 text-blue-700' :
                                                        order.status === 'PREPARING' ? 'bg-orange-100 text-orange-700' :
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
                    ))}
                </div>
            )}
        </div>
    );
}
