import React, { useState, useEffect } from 'react';
import { FaTimes, FaPlus, FaMinus } from 'react-icons/fa';
import Button from '../../../components/ui/button/Button';

const DishModal = ({ item, onClose, onAddToCart, initialData = null }) => {
    const [quantity, setQuantity] = useState(1);
    const [selectedVariant, setSelectedVariant] = useState(null);
    const [selectedAddons, setSelectedAddons] = useState([]);
    const [note, setNote] = useState('');

    useEffect(() => {
        if (item) {
            if (initialData) {
                // Edit Mode
                setQuantity(initialData.quantity || 1);
                setSelectedVariant(initialData.selectedVariant || null);
                setSelectedAddons(initialData.selectedAddons || []);
                setNote(initialData.note || '');
            } else {
                // New Add Mode
                // Default select first variant if exists
                if (item.variants && item.variants.length > 0) {
                    setSelectedVariant(item.variants[0]);
                } else {
                    setSelectedVariant(null);
                }
                setQuantity(1);
                setSelectedAddons([]);
                setNote('');
            }
        }
    }, [item, initialData]);

    if (!item) return null;

    // Price Calculation
    // User requested to ignore offers for now.
    const baseUnitCost = selectedVariant ? Number(selectedVariant.price) : Number(item.price);
    const addonsUnitCost = selectedAddons.reduce((acc, addon) => acc + Number(addon.price), 0);
    const totalUnitCost = baseUnitCost + addonsUnitCost;
    const finalTotalPrice = totalUnitCost * quantity;

    const handleAddonToggle = (addon) => {
        if (selectedAddons.find(a => a.id === addon.id)) {
            setSelectedAddons(selectedAddons.filter(a => a.id !== addon.id));
        } else {
            setSelectedAddons([...selectedAddons, addon]);
        }
    };

    const handleAction = () => {
        const cartItem = {
            ...item,
            cartId: initialData?.cartId || Date.now(),
            selectedVariant,
            selectedAddons,
            quantity,
            note,
            finalPrice: totalUnitCost // Unit price
        };
        onAddToCart(cartItem);
        onClose();
    };

    return (
        <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/50 backdrop-blur-sm animate-fade-in">
            <div className="bg-white w-full max-w-md sm:rounded-2xl rounded-t-2xl max-h-[90vh] flex flex-col shadow-2xl animate-slide-up">

                {/* Header Image */}
                <div className="relative h-48 sm:h-56 shrink-0">
                    {item.imageUrl ? (
                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover sm:rounded-t-2xl rounded-t-2xl" />
                    ) : (
                        <div className="w-full h-full bg-gray-200 flex items-center justify-center text-gray-400">No Image</div>
                    )}
                    <button
                        onClick={onClose}
                        className="absolute top-4 right-4 bg-white/80 p-2 rounded-full text-gray-800 hover:bg-white transition-colors"
                    >
                        <FaTimes />
                    </button>
                    <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/60 to-transparent p-4">
                        <h2 className="text-xl font-bold text-white shadow-sm">{item.name}</h2>
                    </div>
                </div>

                {/* Content - Scrollable */}
                <div className="flex-1 overflow-y-auto p-4 space-y-6">
                    <p className="text-gray-600 text-sm leading-relaxed">{item.description}</p>

                    {/* Variants */}
                    {item.variants && Array.isArray(item.variants) && item.variants.length > 0 && (
                        <div>
                            <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase tracking-wide">Choose Size</h3>
                            <div className="space-y-2">
                                {item.variants.map(variant => (
                                    <label key={variant.id} className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${selectedVariant?.id === variant.id ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-gray-200 hover:border-gray-300'}`}>
                                        <div className="flex items-center gap-3">
                                            <div className={`w-5 h-5 rounded-full border flex items-center justify-center ${selectedVariant?.id === variant.id ? 'border-brand-500' : 'border-gray-300'}`}>
                                                {selectedVariant?.id === variant.id && <div className="w-2.5 h-2.5 rounded-full bg-brand-500" />}
                                            </div>
                                            <span className="font-medium text-gray-700">{variant.name}</span>
                                        </div>
                                        <span className="font-semibold text-gray-900">${variant.price}</span>
                                        <input
                                            type="radio"
                                            name="variant"
                                            className="hidden"
                                            checked={selectedVariant?.id === variant.id}
                                            onChange={() => setSelectedVariant(variant)}
                                        />
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Addons */}
                    {item.addons && Array.isArray(item.addons) && item.addons.length > 0 && (
                        <div>
                            <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase tracking-wide">Add-ons</h3>
                            <div className="space-y-2">
                                {item.addons.map(addon => {
                                    const isSelected = selectedAddons.some(a => a.id === addon.id);
                                    return (
                                        <label key={addon.id} className={`flex items-center justify-between p-3 rounded-xl border cursor-pointer transition-all ${isSelected ? 'border-brand-500 bg-brand-50 ring-1 ring-brand-500' : 'border-gray-200 hover:border-gray-300'}`}>
                                            <div className="flex items-center gap-3">
                                                <div className={`w-5 h-5 rounded-md border flex items-center justify-center ${isSelected ? 'border-brand-500 bg-brand-500 text-white' : 'border-gray-300'}`}>
                                                    {isSelected && <FaPlus size={10} />}
                                                </div>
                                                <span className="font-medium text-gray-700">{addon.name}</span>
                                            </div>
                                            <span className="text-sm text-gray-500">+${addon.price}</span>
                                            <input
                                                type="checkbox"
                                                className="hidden"
                                                checked={isSelected}
                                                onChange={() => handleAddonToggle(addon)}
                                            />
                                        </label>
                                    );
                                })}
                            </div>
                        </div>
                    )}

                    {/* Note */}
                    <div>
                        <h3 className="font-bold text-gray-800 mb-3 text-sm uppercase tracking-wide">Special Instructions</h3>
                        <textarea
                            value={note}
                            onChange={(e) => setNote(e.target.value)}
                            placeholder="E.g. No onions, extra spicy..."
                            className="w-full p-3 bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-brand-500 text-sm"
                            rows="2"
                        />
                    </div>

                    {/* Price Breakdown */}
                    <div className="bg-gray-50 p-4 rounded-xl border border-gray-200 text-sm space-y-2">
                        <h3 className="font-bold text-gray-800 mb-2 uppercase tracking-wide text-xs">Price Details</h3>
                        <div className="flex justify-between text-gray-600">
                            <span>Base Price ({selectedVariant ? selectedVariant.name : 'Standard'})</span>
                            <span>${baseUnitCost.toFixed(2)}</span>
                        </div>
                        {selectedAddons.map(addon => (
                            <div key={addon.id} className="flex justify-between text-gray-600">
                                <span>+ {addon.name}</span>
                                <span>${Number(addon.price).toFixed(2)}</span>
                            </div>
                        ))}
                        <div className="border-t border-gray-200 pt-2 flex justify-between font-bold text-gray-800">
                            <span>Total per Item</span>
                            <span>${totalUnitCost.toFixed(2)}</span>
                        </div>
                    </div>
                </div>

                {/* Footer Actions */}
                <div className="p-4 border-t border-gray-100 bg-white sm:rounded-b-2xl">
                    <div className="flex items-center gap-4">
                        {/* Quantity */}
                        <div className="flex items-center gap-3 bg-gray-100 rounded-xl px-2 py-1">
                            <button
                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-sm text-gray-600 active:scale-90 transition-transform"
                            >
                                <FaMinus size={10} />
                            </button>
                            <span className="font-bold w-6 text-center">{quantity}</span>
                            <button
                                onClick={() => setQuantity(quantity + 1)}
                                className="w-8 h-8 flex items-center justify-center bg-white rounded-lg shadow-sm text-gray-600 active:scale-90 transition-transform"
                            >
                                <FaPlus size={10} />
                            </button>
                        </div>

                        {/* Add Button */}
                        <Button
                            className="flex-1 !py-3 !text-base shadow-lg shadow-brand-500/30"
                            onClick={handleAction}
                        >
                            {initialData ? 'Update Cart' : 'Add to Cart'} - ${finalTotalPrice.toFixed(2)}
                        </Button>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default DishModal;
