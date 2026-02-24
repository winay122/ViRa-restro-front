import api from '../../../utils/axios';

// Public API Service for Customers

export const getPublicRestaurant = async (restaurantId) => {
    const response = await api.get(`/public/restaurant/${restaurantId}`);
    return response.data;
};

export const getPublicMenu = async (restaurantId) => {
    const response = await api.get(`/public/menu/${restaurantId}`);
    return response.data;
};

export const getPublicMenuItems = async (restaurantId, params) => {
    const query = new URLSearchParams(params).toString();
    const response = await api.get(`/public/menu/${restaurantId}/items?${query}`);
    return response.data;
};

export const identifyCustomer = async (restaurantId, data) => {
    const response = await api.post(`/public/identify/${restaurantId}`, data);
    return response.data;
};

export const placeOrder = async (restaurantId, orderData) => {
    const response = await api.post(`/public/order/${restaurantId}`, orderData);
    return response.data;
};

export const trackOrder = async (orderId) => {
    const response = await api.get(`/public/order/${orderId}`);
    return response.data;
};

export const getTable = async (tableId) => {
    const response = await api.get(`/public/table/${tableId}`);
    return response.data;
};

export const getPublicTables = async (restaurantId) => {
    const response = await api.get(`/public/tables/${restaurantId}`);
    return response.data;
};

export const cancelOrder = async (orderId) => {
    const response = await api.post(`/public/order/${orderId}/cancel`);
    return response.data;
};

export const getCustomerOrders = async (restaurantId, customerId) => {
    const response = await api.get(`/public/orders/${restaurantId}/${customerId}`);
    return response.data;
};
