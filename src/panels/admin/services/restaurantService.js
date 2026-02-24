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
