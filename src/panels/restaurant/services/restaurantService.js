import axios from '../../../utils/axios';

const BASE_URL = '/restaurant';

export const getRestaurant = async (id) => {
    const response = await axios.get(`${BASE_URL}/${id}`);
    return response.data;
};

export const updateRestaurant = async (id, data) => {
    // Check if data contains files (for FormData)
    let isFormData = data instanceof FormData;

    const response = await axios.put(`${BASE_URL}/${id}`, data, {
        headers: {
            'Content-Type': isFormData ? 'multipart/form-data' : 'application/json'
        }
    });
    return response.data;
};

export const updateRestaurantPassword = async (id, oldPassword, newPassword) => {
    const response = await axios.put(`${BASE_URL}/${id}/password`, {
        oldPassword,
        newPassword
    });
    return response.data;
};

// Staff Management
export const createStaff = async (restaurantId, data) => {
    const response = await axios.post(`${BASE_URL}/${restaurantId}/staff`, data);
    return response.data;
};

export const updateStaff = async (restaurantId, staffId, data) => {
    const response = await axios.put(`${BASE_URL}/${restaurantId}/staff/${staffId}`, data);
    return response.data;
};

export const getStaff = async (restaurantId) => {
    const response = await axios.get(`${BASE_URL}/${restaurantId}/staff`);
    return response.data; // Interceptor returns response.data, which is { status: 'success', data: [...] }
};
