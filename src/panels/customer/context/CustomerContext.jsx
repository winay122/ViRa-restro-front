import React, { createContext, useContext, useState, useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { getPublicRestaurant } from '../services/customerService';

const CustomerContext = createContext();

export const useCustomer = () => useContext(CustomerContext);

export const CustomerProvider = ({ children }) => {
    const params = useParams(); // May not work here if outside Route? 
    // Actually Provider is inside CustomerLayout which is inside Route, so useParams might work if the route captures it.
    // BUT CustomerRoutes path is /r/:restaurantId/* 
    // So if we wrap in Layout, we should have access.

    // State
    // If params.tableId exists, it overrides local state. If not, we use local state.
    // Actually we can't easily sync React Router params to state bi-directionally easily without effects.

    // Better approach:
    // tableId in context = params.tableId || internalTableId;

    // State
    const [restaurant, setRestaurant] = useState(null);
    const [tableId, setTableId] = useState(null);
    const [tableName, setTableName] = useState(''); // Add this
    const [cart, setCart] = useState([]);
    const [customer, setCustomer] = useState(null);
    const [loading, setLoading] = useState(true);

    // Sync tableId from Params if present
    useEffect(() => {
        if (params.tableId) {
            setTableId(params.tableId);
        }
    }, [params.tableId]);

    // Initial Load
    useEffect(() => {
        // Load from LocalStorage
        try {
            const storedCart = localStorage.getItem('vira_cart');
            if (storedCart) {
                const parsedCart = JSON.parse(storedCart);
                if (Array.isArray(parsedCart)) {
                    setCart(parsedCart);
                }
            }
        } catch (error) {
            console.error("Failed to parse cart from local storage", error);
            localStorage.removeItem('vira_cart'); // Clear corrupted data
        }

        try {
            const storedCustomer = localStorage.getItem('vira_customer');
            if (storedCustomer) setCustomer(JSON.parse(storedCustomer));
        } catch (error) {
            console.error("Failed to parse customer from local storage", error);
            localStorage.removeItem('vira_customer');
        }

        // We can't easily get params here if this component isn't directly rendered by a Route with params.
        // But since it's used in CustomerLayout...
        // Let's defer fetching restaurant until we know the ID.
    }, []);

    // Persist Cart
    useEffect(() => {
        localStorage.setItem('vira_cart', JSON.stringify(cart));
    }, [cart]);

    // Persist Customer
    useEffect(() => {
        if (customer) localStorage.setItem('vira_customer', JSON.stringify(customer));
    }, [customer]);

    const addToCart = (item, quantity, variant, addons, note) => {
        // Handle undefined args by checking if item has them
        const qty = quantity !== undefined ? quantity : (item.quantity || 1);
        const vart = variant !== undefined ? variant : (item.variant || item.selectedVariant || null);
        const adds = addons !== undefined ? addons : (item.addons || item.selectedAddons || []);
        const nt = note !== undefined ? note : (item.note || '');

        setCart(prev => {
            // Check if same item + variant + addons + note exists
            const existingIndex = prev.findIndex(i =>
                i.id === item.id &&
                i.variant?.name === vart?.name &&
                JSON.stringify(i.addons) === JSON.stringify(adds) &&
                i.note === nt
            );

            if (existingIndex > -1) {
                const newCart = [...prev];
                newCart[existingIndex].quantity += qty;
                return newCart;
            }

            return [...prev, {
                ...item,
                quantity: qty,
                variant: vart,
                addons: adds,
                note: nt,
                cartId: Date.now() + Math.random() // Unique ID for cart item
            }];
        });
    };

    const removeFromCart = (cartId) => {
        setCart(prev => prev.filter(item => item.cartId !== cartId));
    };

    const clearCart = () => setCart([]);

    const cartTotal = cart.reduce((total, item) => {
        let price = Number(item.price) || 0;
        if (item.variant) {
            price = Number(item.variant.price) || 0;
        }
        if (item.addons && Array.isArray(item.addons)) {
            item.addons.forEach(addon => {
                price += (Number(addon.price) || 0);
            });
        }
        return total + (price * (item.quantity || 1));
    }, 0);

    const value = {
        restaurant,
        setRestaurant,
        tableId,
        setTableId,
        tableName,      // Add this
        setTableName,   // Add this
        cart,
        addToCart,
        removeFromCart,
        clearCart,
        cartTotal,
        customer,
        setCustomer,
        loading,
        setLoading
    };

    return (
        <CustomerContext.Provider value={value}>
            {children}
        </CustomerContext.Provider>
    );
};
