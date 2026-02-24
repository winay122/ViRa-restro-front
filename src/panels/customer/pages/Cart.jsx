import React, { useState } from 'react';
import Price from '../../../components/common/Price';
import { useCustomer } from '../context/CustomerContext';
import { placeOrder } from '../services/customerService';
import { useNavigate } from 'react-router-dom';
import { FaTrash, FaArrowLeft, FaUtensils, FaPen } from 'react-icons/fa';
import Button from '../../../components/ui/button/Button';
import UserIdentificationModal from '../components/UserIdentificationModal';
import DishModal from '../components/DishModal';
import Swal from 'sweetalert2';
import ErrorBoundary from '../../../components/common/ErrorBoundary';

export default function Cart() {
    const { cart, removeFromCart, clearCart, addToCart, cartTotal, restaurant, tableId, customer } = useCustomer();
    const navigate = useNavigate();
    const [showAuthModal, setShowAuthModal] = useState(false);
    const [authMode, setAuthMode] = useState('order'); // 'order' or 'edit'
    const [loading, setLoading] = useState(false);

    if (!restaurant) {
        return <div className="p-8 text-center text-gray-500">Loading...</div>;
    }

    // Edit Item State
    const [editingItem, setEditingItem] = useState(null);

    // Helper to update cart item (we can reuse addToCart if we remove old one, or add updateToCart to context)
    // For now, let's just remove old and add new when editing, but we need to keep the index/order?
    // Better: Context should support update. But for simplicity: Remove Old -> Add New with same ID?
    // Wait, addToCart generates ID if not present, or increments if present.
    // If we edit, we want to replace the specific cart item.
    // Let's implement a simple update in Cart Component: Remove then Add.

    const handleUpdateCartItem = (updatedItem) => {
        removeFromCart(editingItem.cartId);
        // updatedItem contains the new selections from DishModal
        // We must pass them explicitly because addToCart expects (item, qty, variant, addons, note)
        addToCart(
            updatedItem,
            updatedItem.quantity,
            updatedItem.selectedVariant,
            updatedItem.selectedAddons,
            updatedItem.note
        );
        setEditingItem(null);
    };

    if (cart.length === 0) {
        return (
            <div className="min-h-[60vh] flex flex-col items-center justify-center p-8 text-center text-gray-500">
                <div className="bg-gray-100 p-6 rounded-full mb-4">
                    <FaUtensils size={32} className="text-gray-300" />
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">Your Cart is Empty</h3>
                <p className="mb-6">Good food is waiting for you!</p>
                <Button onClick={() => navigate(-1)}>Browse Menu</Button>
            </div>
        );
    }

    const handlePlaceOrder = async () => {
        if (!customer) {
            setAuthMode('order');
            setShowAuthModal(true);
            return;
        }
        submitOrder(customer);
    };

    const handleEditCustomer = () => {
        setAuthMode('edit');
        setShowAuthModal(true);
    };

    const submitOrder = async (cust) => {
        setLoading(true);
        try {
            const orderData = {
                tableId,
                items: cart.map(item => ({
                    menuItemId: item.id,
                    quantity: item.quantity,
                    variantName: item.variant?.name,
                    addons: item.addons,
                    note: item.note
                })),
                customerId: cust.isGuest ? null : cust.id,
                customerName: cust.name,
                customerPhone: cust.phone,
                paymentMethod: 'CASH'
            };

            const order = await placeOrder(restaurant.id, orderData);

            clearCart();
            if (tableId) {
                navigate(`/r/${restaurant.id}/t/${tableId}/order/${order.idx}`);
            } else {
                navigate(`/r/${restaurant.id}/order/${order.idx}`);
            }

        } catch (error) {
            console.error("Order Failed", error);
            Swal.fire("Error", "Failed to place order. Please try again.", "error");
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="p-4 pb-24">
            <div className="flex items-center gap-3 mb-6">
                <button onClick={() => navigate(-1)} className="p-2 rounded-full hover:bg-gray-100">
                    <FaArrowLeft />
                </button>
                <h1 className="text-xl font-bold">Your Cart</h1>
            </div>

            {/* Customer Details */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mb-4 flex justify-between items-center">
                <div>
                    <h3 className="font-bold text-sm text-gray-800">Deliver to</h3>
                    {customer ? (
                        <p className="text-sm text-gray-600">
                            {customer.name || 'Guest'} <span className="text-gray-400">|</span> {customer.phone || 'No Phone'}
                        </p>
                    ) : (
                        <p className="text-sm text-gray-400">Guest</p>
                    )}
                </div>
                <button onClick={handleEditCustomer} className="text-brand-600 text-sm font-medium">
                    {customer ? 'Edit' : 'Login'}
                </button>
            </div>

            <div className="space-y-4">
                {cart.map(item => (
                    <div key={item.cartId} className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 flex gap-4">
                        {/* Img */}
                        <div className="w-16 h-16 bg-gray-200 rounded-lg overflow-hidden shrink-0">
                            {item.imageUrl && <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />}
                        </div>

                        <div className="flex-1">
                            <div className="flex justify-between items-start">
                                <h3 className="font-bold text-gray-800 text-sm">{item.name}</h3>
                                <div className="flex gap-1">
                                    <button onClick={() => setEditingItem(item)} className="text-gray-400 hover:text-brand-600 p-1">
                                        <FaPen size={12} />
                                    </button>
                                    <button onClick={() => removeFromCart(item.cartId)} className="text-red-500 hover:text-red-600 p-1">
                                        <FaTrash size={12} />
                                    </button>
                                </div>
                            </div>

                            {item.variant && <p className="text-xs text-gray-500">Size: {item.variant?.name || 'Standard'}</p>}
                            {item.addons && Array.isArray(item.addons) && item.addons.length > 0 && (
                                <p className="text-xs text-gray-500">
                                    + {item.addons.map(a => a.name).join(', ')}
                                </p>
                            )}
                            {item.note && <p className="text-xs text-gray-400 italic">"{item.note}"</p>}

                            <div className="flex justify-between items-center mt-2">
                                <span className="text-brand-600 font-bold text-sm">
                                    ${((item.finalPrice || item.price) * item.quantity).toFixed(2)}
                                </span>
                                <div className="text-sm font-medium bg-gray-100 px-2 py-0.5 rounded text-gray-600">
                                    Qty: {item.quantity}
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>



            {/* Bill Details */}
            <div className="bg-white p-4 rounded-xl shadow-sm border border-gray-100 mt-6 space-y-2">
                <h3 className="font-bold text-sm mb-2">Bill Details</h3>
                <div className="flex justify-between text-sm text-gray-600">
                    <span>Item Total</span>
                    <Price amount={cartTotal} />
                </div>
                {Number(restaurant?.taxRate) > 0 && (
                    <div className="flex justify-between text-sm text-gray-600">
                        <span>Taxes ({Number(restaurant.taxRate)}%)</span>
                        <Price amount={(cartTotal * Number(restaurant.taxRate)) / 100} />
                    </div>
                )}
                <div className="border-t border-dashed border-gray-200 my-2"></div>
                <div className="flex justify-between font-bold text-gray-800">
                    <span>To Pay</span>
                    <Price amount={cartTotal + (cartTotal * (Number(restaurant?.taxRate) || 0)) / 100} />
                </div>
            </div>

            {/* Sticky Action Footer */}
            <div className="fixed bottom-0 left-0 right-0 p-4 bg-white border-t border-gray-100 z-20 flex justify-center">
                <div className="w-full max-w-md">
                    <Button
                        onClick={handlePlaceOrder}
                        disabled={loading}
                        className="w-full py-4 rounded-xl text-lg shadow-lg shadow-brand-500/30"
                    >
                        {loading ? 'Placing Order...' : 'Place Order'}
                    </Button>
                </div>
            </div>

            {/* Auth Modal */}
            {showAuthModal && (
                <ErrorBoundary key="auth-modal">
                    <UserIdentificationModal
                        restaurantId={restaurant.id}
                        onClose={() => setShowAuthModal(false)}
                        onSuccess={(cust) => {
                            setShowAuthModal(false);
                            if (authMode === 'order') {
                                submitOrder(cust);
                            }
                        }}
                    />
                </ErrorBoundary>
            )}

            {/* Dish Edit Modal */}
            {editingItem && (
                <ErrorBoundary key="dish-modal">
                    <DishModal
                        item={editingItem}
                        initialData={{
                            quantity: editingItem.quantity || 1,
                            variant: editingItem.variant,
                            selectedVariant: editingItem.variant || null, // Ensure fallback
                            selectedAddons: editingItem.addons || [],
                            note: editingItem.note || '',
                            cartId: editingItem.cartId
                        }}
                        onClose={() => setEditingItem(null)}
                        onAddToCart={handleUpdateCartItem}
                    />
                </ErrorBoundary>
            )}
        </div>
    );
}
