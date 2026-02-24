import React, { useState, useEffect } from 'react';
import Price from '../../../components/common/Price';
import { useCustomer } from '../context/CustomerContext';
import { getPublicMenu } from '../services/customerService';
import { FaShoppingCart, FaSearch, FaLeaf, FaDrumstickBite, FaCircle, FaStore } from 'react-icons/fa';
import { useNavigate } from 'react-router-dom';
import Button from '../../../components/ui/button/Button';
import DishModal from '../components/DishModal';
import TableSelectionModal from '../components/TableSelectionModal';
import ErrorBoundary from '../../../components/common/ErrorBoundary';

export default function Menu() {
    const { restaurant, tableId, addToCart, cart, setTableId, tableName } = useCustomer();
    const navigate = useNavigate();

    const [categories, setCategories] = useState([]);
    const [activeCategory, setActiveCategory] = useState('all');
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [selectedItem, setSelectedItem] = useState(null);
    const [showTableModal, setShowTableModal] = useState(false);

    useEffect(() => {
        if (restaurant) {
            fetchMenu();
            if (!tableId) {
                setShowTableModal(true);
            }
        }
    }, [restaurant, tableId]);

    const fetchMenu = async () => {
        try {
            const data = await getPublicMenu(restaurant.id);
            setCategories(data);
        } catch (error) {
            console.error("Failed to load menu", error);
        } finally {
            setLoading(false);
        }
    };

    // Filter Items
    const getFilteredItems = () => {
        if (!categories) return [];

        let allItems = [];
        if (activeCategory === 'all') {
            categories.forEach(cat => {
                if (cat.items) allItems.push(...cat.items);
            });
        } else {
            const cat = categories.find(c => c.id === activeCategory);
            if (cat && cat.items) allItems = cat.items;
        }

        if (search) {
            allItems = allItems.filter(item =>
                item.name.toLowerCase().includes(search.toLowerCase()) ||
                item.description?.toLowerCase().includes(search.toLowerCase())
            );
        }

        return allItems;
    };

    const filteredItems = getFilteredItems();
    const cartItemCount = cart.reduce((acc, item) => acc + item.quantity, 0);

    const handleAddToCart = (item) => {
        if (item.variants?.length > 0 || item.addons?.length > 0) {
            setSelectedItem(item);
        } else {
            addToCart(item);
        }
    };

    const handleModalAddToCart = (cartItem) => {
        addToCart(
            cartItem,
            cartItem.quantity,
            cartItem.selectedVariant,
            cartItem.selectedAddons,
            cartItem.note
        );
        setSelectedItem(null);
    };

    const handleSelectTable = (tid) => {
        setTableId(tid);
        setShowTableModal(false);
        // Use absolute path to avoid relative nesting issues
        navigate(`/r/${restaurant.id}/t/${tid}`);
    };

    const handleSkipTable = () => {
        setShowTableModal(false);
        setTableId(null);
        // If we are currently at a table URL, navigate to root
        navigate(`/r/${restaurant.id}`);
    };

    if (loading) return <div className="p-8 text-center text-gray-500">Loading menu...</div>;

    return (
        <div className="pb-24">
            {/* Search Bar */}
            <div className="p-4 sticky top-[72px] bg-white/95 backdrop-blur-sm z-10 border-b border-gray-100">
                <div className="flex gap-2 mb-3">
                    <div className="relative flex-1">
                        <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
                        <input
                            type="text"
                            placeholder="Search for dishes..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full pl-10 pr-4 py-2.5 bg-gray-100 rounded-xl text-sm outline-none focus:ring-2 focus:ring-brand-500"
                        />
                    </div>
                    <button
                        onClick={() => navigate('track')}
                        className="px-4 bg-gray-100 text-brand-600 rounded-xl font-bold text-xs flex flex-col items-center justify-center hover:bg-brand-50 transition-colors"
                    >
                        <span>Track</span>
                    </button>
                    {/* Change Table Button */}
                    {tableId ? (
                        <button
                            onClick={() => setShowTableModal(true)}
                            className="px-4 bg-brand-50 text-brand-600 border border-brand-200 rounded-xl font-bold text-xs flex flex-col items-center justify-center hover:bg-brand-100 transition-colors"
                        >
                            <span className="text-[10px] uppercase opacity-70">Table</span>
                            <span className="line-clamp-1 max-w-[60px]">{tableName || '...'}</span>
                        </button>
                    ) : (
                        <button
                            onClick={() => setShowTableModal(true)}
                            className="px-4 bg-gray-100 text-gray-600 rounded-xl font-bold text-xs flex flex-col items-center justify-center hover:bg-gray-200 transition-colors"
                        >
                            <FaStore />
                            <span className="text-[10px] mt-0.5">Pick Table</span>
                        </button>
                    )}
                </div>

                {/* Categories */}
                <div className="flex gap-2 mt-4 overflow-x-auto pb-2 no-scrollbar">
                    <button
                        onClick={() => setActiveCategory('all')}
                        className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${activeCategory === 'all' ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                    >
                        All
                    </button>
                    {categories.map(cat => (
                        <button
                            key={cat.id}
                            onClick={() => setActiveCategory(cat.id)}
                            className={`whitespace-nowrap px-4 py-1.5 rounded-full text-sm font-medium transition-colors ${activeCategory === cat.id ? 'bg-brand-500 text-white' : 'bg-gray-100 text-gray-600'}`}
                        >
                            {cat.name}
                        </button>
                    ))}
                </div>
            </div>

            {/* Menu Items */}
            <div className="p-4 space-y-6">
                {filteredItems.length === 0 ? (
                    <div className="text-center py-10 text-gray-500">
                        <p>No items found.</p>
                    </div>
                ) : (
                    filteredItems.map(item => {
                        const itemInCart = cart.filter(c => c.id === item.id);
                        const totalQty = itemInCart.reduce((sum, i) => sum + i.quantity, 0);

                        return (
                            <div key={item.id} className={`bg-white rounded-2xl p-4 shadow-sm border flex gap-4 transition-all ${totalQty > 0 ? 'border-brand-500 ring-1 ring-brand-500 bg-brand-50/10' : 'border-gray-100'}`}>
                                {/* Image */}
                                <div className="w-24 h-24 bg-gray-200 rounded-xl overflow-hidden shrink-0 relative">
                                    {item.imageUrl ? (
                                        <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                                    ) : (
                                        <div className="w-full h-full flex items-center justify-center bg-gray-100 text-gray-400 text-xs">No Image</div>
                                    )}
                                    {totalQty > 0 && (
                                        <div className="absolute top-0 right-0 bg-brand-600 text-white text-xs font-bold px-2 py-1 rounded-bl-lg shadow-sm">
                                            {totalQty}x
                                        </div>
                                    )}
                                </div>

                                {/* Details */}
                                <div className="flex-1 min-w-0 flex flex-col justify-between">
                                    <div>
                                        <div className="flex justify-between items-start">
                                            <h3 className="font-bold text-gray-800 line-clamp-1">{item.name}</h3>
                                            <div className="flex items-center gap-1">
                                                <div className={`mt-1 ${item.isVeg ? 'text-green-600' : 'text-red-600'}`}>
                                                    <FaCircle size={10} className={`border border-current p-[1px] rounded-sm box-content`} />
                                                </div>
                                            </div>
                                        </div>
                                        <p className="text-xs text-gray-500 line-clamp-2 mt-1">{item.description}</p>

                                        {/* Badges */}
                                        {itemInCart.length > 0 && (
                                            <div className="mt-2 flex flex-wrap gap-1">
                                                {itemInCart.map((cItem, idx) => (
                                                    <span key={idx} className="text-[10px] bg-brand-100 text-brand-700 px-1.5 py-0.5 rounded border border-brand-200">
                                                        {cItem.quantity}x {cItem.variant?.name || 'Reg'}
                                                    </span>
                                                ))}
                                            </div>
                                        )}
                                    </div>

                                    <div className="flex justify-between items-end mt-2">
                                        <div>
                                            <span className="font-bold text-brand-600"><Price amount={item.price} /></span>
                                        </div>

                                        <Button
                                            size="sm"
                                            className={`!px-4 !py-1 text-xs h-8 shadow-sm ${totalQty > 0
                                                ? 'bg-brand-50 text-brand-700 border border-brand-200 hover:bg-brand-100'
                                                : 'bg-brand-600 text-white hover:bg-brand-700'
                                                }`}
                                            onClick={() => handleAddToCart(item)}
                                        >
                                            {totalQty > 0 ? 'ADD MORE' : 'ADD'}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        );
                    })
                )}
            </div>

            {/* Floating Cart Button */}
            {cartItemCount > 0 && (
                <div className="fixed bottom-6 left-0 right-0 px-4 flex justify-center z-20">
                    <button
                        onClick={() => navigate('cart')}
                        className="bg-brand-600 text-white w-full max-w-sm rounded-[18px] p-4 shadow-xl shadow-brand-500/30 flex justify-between items-center transform active:scale-95 transition-all"
                    >
                        <div className="flex items-center gap-3">
                            <div className="bg-white/20 px-3 py-1 rounded-lg text-sm font-bold">
                                {cartItemCount}
                            </div>
                            <span className="text-sm font-semibold">View Cart {tableId ? '' : '(No Table)'}</span>
                        </div>
                        <span className="font-bold text-lg"><FaShoppingCart /></span>
                    </button>
                </div>
            )}

            {/* Modals */}
            {selectedItem && (
                <DishModal
                    item={selectedItem}
                    onClose={() => setSelectedItem(null)}
                    onAddToCart={handleModalAddToCart}
                />
            )}

            {showTableModal && restaurant && (
                <ErrorBoundary key="table-modal">
                    <TableSelectionModal
                        restaurantId={restaurant.id}
                        onSelectTable={handleSelectTable}
                        onSkip={handleSkipTable}
                    />
                </ErrorBoundary>
            )}
        </div>
    );
}
