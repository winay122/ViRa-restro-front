import api from "../../../utils/axios";

const role = "admin";

export const getAllRestaurants = async (params = {}) => {
    const { page, limit, search, status, sortBy, sortOrder } = params;
    const query = new URLSearchParams();
    if (page) query.append('page', page);
    if (limit) query.append('limit', limit);
    if (search) query.append('search', search);
    if (status) query.append('status', status);
    if (sortBy) query.append('sortBy', sortBy);
    if (sortOrder) query.append('sortOrder', sortOrder);

    const response = await api.get(`/restaurant?${query.toString()}`, { role });
    return response.data;
};

export const updateRestaurantStatus = async (id, status) => {
    const response = await api.patch(`/restaurant/${id}/status`, { status }, { role });
    return response.data;
};

export const getRestaurantById = async (id) => {
    return await api.get(`/restaurant/${id}`, { role });
};

export const createRestaurant = async (data) => {
    return await api.post("/restaurant", data, { role });
};

export const updateRestaurant = async (id, data) => {
    return await api.put(`/restaurant/${id}`, data, { role });
};

export const deleteRestaurant = async (id) => {
    return await api.delete(`/restaurant/${id}`, { role });
};
export const updateRestaurantPassword = async (id, password) => {
    const response = await api.patch(`/restaurant/${id}/password`, { password }, { role });
    return response;
};

export const getRestaurantOrders = async (restaurantId, params = {}) => {
    const query = new URLSearchParams();
    if (params.page) query.append('page', params.page);
    if (params.limit) query.append('limit', params.limit);
    if (params.status) query.append('status', params.status);
    if (params.startDate) query.append('startDate', params.startDate);
    if (params.endDate) query.append('endDate', params.endDate);
    if (params.sortOrder) query.append('sortOrder', params.sortOrder);
    if (params.search) query.append('search', params.search);
    // Use /admin/... prefix so axios interceptor uses the admin token
    const response = await api.get(`/admin/restaurant-orders/${restaurantId}?${query.toString()}`);
    return response;
};

export const getRestaurantStaff = async (restaurantId) => {
    const response = await api.get(`/admin/restaurant-staff/${restaurantId}`);
    return response;
};
