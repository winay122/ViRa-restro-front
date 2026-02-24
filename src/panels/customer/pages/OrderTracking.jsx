import React, { useEffect, useState } from 'react';
import Price from '../../../components/common/Price';
import { useParams, useNavigate } from 'react-router-dom';
import { trackOrder, cancelOrder } from '../services/customerService';
import { initSocket, getSocket, disconnectSocket } from '../../../utils/socket';
import { FaCheckCircle, FaConciergeBell, FaFire, FaUtensils, FaArrowLeft, FaPrint } from 'react-icons/fa';
import Button from '../../../components/ui/button/Button';
import Swal from 'sweetalert2';

const ORDER_STEPS = [
    { status: 'PENDING', label: 'Order Placed', icon: FaConciergeBell, bg: 'bg-yellow-100', color: 'text-yellow-600' },
    { status: 'CONFIRMED', label: 'Confirmed', icon: FaCheckCircle, bg: 'bg-blue-100', color: 'text-blue-600' },
    { status: 'PREPARING', label: 'Cooking', icon: FaFire, bg: 'bg-orange-100', color: 'text-orange-600' },
    { status: 'READY', label: 'Ready to Serve', icon: FaConciergeBell, bg: 'bg-indigo-100', color: 'text-indigo-600' },
    { status: 'SERVED', label: 'Served', icon: FaUtensils, bg: 'bg-blue-100', color: 'text-blue-600' },
    { status: 'PAYMENT_PROCESSING', label: 'Payment Verification', icon: FaFire, bg: 'bg-orange-100', color: 'text-orange-600' },
    { status: 'COMPLETED', label: 'Paid & Thank You', icon: FaCheckCircle, bg: 'bg-green-100', color: 'text-green-600' }
];

export default function OrderTracking() {
    const { orderId } = useParams();
    const navigate = useNavigate();
    const [order, setOrder] = useState(null);
    const [loading, setLoading] = useState(true);

    const fetchOrder = async () => {
        try {
            const data = await trackOrder(orderId);
            setOrder(data);
        } catch (error) {
            console.error("Failed to track order", error);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        // Request Notification Permission
        if (Notification.permission !== 'granted') {
            Notification.requestPermission();
        }

        fetchOrder();
    }, [orderId]);

    useEffect(() => {
        if (!order) return;

        // Socket Connection
        const socket = initSocket();
        socket.emit('join-order-room', order.id); // Always join by UUID

        socket.on('order-status-updated', (updatedOrder) => {
            if (updatedOrder.id === order.id) {
                // Browser Notification
                if (Notification.permission === 'granted') {
                    new Notification("Order Updated", {
                        body: `Your order is now ${updatedOrder.status}`,
                        icon: '/vite.svg'
                    });
                }

                setOrder(prev => ({ ...prev, status: updatedOrder.status }));
                if (updatedOrder.status === 'COMPLETED') {
                    Swal.fire("Enjoy!", "Your food has been served.", "success");
                }
            }
        });

        return () => {
            socket.off('order-status-updated');
            // disconnectSocket(); 
        };
    }, [order]);

    const handleCancelOrder = async () => {
        const result = await Swal.fire({
            title: 'Cancel Order?',
            text: "Are you sure you want to cancel this order?",
            icon: 'warning',
            showCancelButton: true,
            confirmButtonColor: '#d33',
            cancelButtonColor: '#3085d6',
            confirmButtonText: 'Yes, cancel it!'
        });

        if (result.isConfirmed) {
            try {
                await cancelOrder(orderId);
                await fetchOrder(); // Refresh status
                Swal.fire('Cancelled!', 'Your order has been cancelled.', 'success');
            } catch (error) {
                console.error("Cancel failed", error);
                Swal.fire('Error', 'Failed to cancel order.', 'error');
            }
        }
    };

    const getCurrentStepIndex = () => {
        if (!order) return 0;
        const index = ORDER_STEPS.findIndex(s => s.status === order.status);
        return index === -1 ? 0 : index; // if cancelled?
    };

    const handlePrint = () => {
        window.print();
    };

    if (loading) return <div className="min-h-screen flex items-center justify-center">Loading status...</div>;
    if (!order) return <div className="p-8 text-center">Order not found.</div>;

    const currentStepIndex = getCurrentStepIndex();

    return (
        <div className="pb-20">
            {/* Header */}
            <div className="bg-brand-600 text-white p-6 pb-12 rounded-b-[2.5rem] shadow-lg relative overflow-hidden">
                <div className="absolute top-0 left-0 w-full h-full bg-white/5 pattern-dots"></div>

                <div className="relative z-10">
                    <div className="flex justify-between items-start mb-4">
                        <button onClick={() => navigate(-1)} className="bg-white/20 p-2 rounded-full backdrop-blur-sm hover:bg-white/30 transition">
                            <FaArrowLeft />
                        </button>
                        <div className="flex flex-col items-end gap-1">
                            <div className="bg-white/20 px-3 py-1 rounded-full text-xs font-medium backdrop-blur-sm">
                                Order #{order.idx}
                            </div>
                            {order.table?.name && (
                                <div className="bg-white/10 px-2 py-0.5 rounded-full text-[10px] font-medium backdrop-blur-sm">
                                    {order.table.name}
                                </div>
                            )}
                        </div>
                    </div>

                    <h1 className="text-2xl font-bold mb-1">
                        {order.status === 'COMPLETED' ? "Enjoy your meal!" : "We're cooking!"}
                    </h1>
                    <p className="text-white/80 text-sm">
                        {order.status === 'COMPLETED' ? "Order served." : "Sit tight, good food takes time."}
                    </p>
                </div>
            </div>

            {/* Status Timeline */}
            <div className="px-6 -mt-8 relative z-20">
                <div className="bg-white rounded-2xl p-6 shadow-xl shadow-gray-200/50">
                    <div className="space-y-6 relative">
                        {/* Connecting Line */}
                        <div className="absolute left-6 top-2 bottom-2 w-0.5 bg-gray-100"></div>

                        {ORDER_STEPS.map((step, index) => {
                            const isCompleted = index <= currentStepIndex;
                            const isCurrent = index === currentStepIndex;
                            const Icon = step.icon;

                            return (
                                <div key={step.status} className={`relative flex items-center gap-4 ${isCompleted ? 'opacity-100' : 'opacity-40 grayscale'}`}>
                                    <div className={`w-12 h-12 rounded-full flex items-center justify-center shrink-0 z-10 transition-all duration-500 ${isCurrent ? `${step.bg} ${step.color} ring-4 ring-white shadow-lg scale-110` : (isCompleted ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-400')}`}>
                                        <Icon size={isCurrent ? 20 : 16} />
                                    </div>
                                    <div className="flex-1">
                                        <h3 className={`font-bold text-sm ${isCurrent ? 'text-gray-800' : 'text-gray-500'}`}>{step.label}</h3>
                                        {isCurrent && step.status !== 'COMPLETED' && <p className="text-xs text-brand-500 font-medium animate-pulse">In Progress...</p>}
                                    </div>
                                    {isCompleted && index < currentStepIndex && (
                                        <div className="text-brand-500"><FaCheckCircle /></div>
                                    )}
                                </div>
                            );
                        })}

                        {order.status === 'CANCELLED' && (
                            <div className="bg-red-50 text-red-600 p-3 rounded-lg text-center font-bold mt-4">
                                Order Cancelled
                            </div>
                        )}
                    </div>
                </div>
            </div>

            {/* Order Summary */}
            <div className="p-6">
                <h3 className="font-bold text-lg mb-4 text-gray-800">Order Summary</h3>
                <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
                    {order.items.map((item, idx) => (
                        <div key={idx} className="flex justify-between items-start border-b border-gray-50 last:border-0 pb-3 last:pb-0">
                            <div className="flex gap-3">
                                <div className="bg-gray-100 w-6 h-6 rounded flex items-center justify-center text-xs font-bold text-gray-600">
                                    {item.quantity}x
                                </div>
                                <div>
                                    <p className="text-sm font-bold text-gray-800">{item.menuItem.name}</p>
                                    {item.variantName && <p className="text-xs text-gray-500">{item.variantName}</p>}
                                </div>
                            </div>
                            <span className="text-sm font-bold text-gray-700"><Price amount={item.price * item.quantity} /></span>
                        </div>
                    ))}

                    <div className="pt-2 border-t border-dashed border-gray-200 space-y-2">
                        <div className="flex justify-between text-sm text-gray-600">
                            <span>Subtotal</span>
                            <Price amount={order.subTotal || (order.totalAmount - (order.taxAmount || 0))} />
                        </div>
                        {Number(order.taxAmount) > 0 && (
                            <div className="flex justify-between text-sm text-gray-600">
                                <span>Tax ({Number(order.taxRate) || 0}%)</span>
                                <Price amount={order.taxAmount} />
                            </div>
                        )}
                        <div className="flex justify-between text-base font-bold text-gray-900 pt-2 border-t border-gray-100">
                            <span>Total Amount</span>
                            <Price amount={order.totalAmount} />
                        </div>
                        <div className="flex justify-between text-xs text-gray-400">
                            <span>Payment Method</span>
                            <span>{order.paymentMethod}</span>
                        </div>
                    </div>
                </div>

                <div className="mt-6 flex flex-col gap-3 justify-center">
                    <Button variant="outline" onClick={handlePrint} className="w-full flex justify-center items-center gap-2">
                        <FaPrint /> Print Receipt
                    </Button>

                    {order.status === 'PENDING' && (
                        <Button
                            variant="ghost"
                            onClick={handleCancelOrder}
                            className="w-full flex justify-center items-center gap-2 text-red-500 hover:bg-red-50 hover:text-red-600"
                        >
                            Cancel Order
                        </Button>
                    )}
                </div>

                {/* CSS for Print */}
                <style>{`
                    @media print {
                        body * { visibility: hidden; }
                        .pb-20, .pb-20 * { visibility: visible; }
                        .pb-20 { position: absolute; left: 0; top: 0; width: 100%; padding: 0 !important; }
                        button { display: none !important; }
                    }
                `}</style>
            </div>
        </div>
    );
}
