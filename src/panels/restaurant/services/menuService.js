import api from "../../../utils/axios";

// --- Public / General ---
export const getMenu = async () => {
    const response = await api.get("/menu");
    return response.data; // Standard response wrapper handling
};

// Also usually 'getMenu' returns categories with items.
// If we need just categories list for dropdowns, we might filter client side or use same endpoint.

// --- Categories ---
export const getCategories = async () => {
    // Re-use getMenu as it returns categories
    return await getMenu();
};

export const createCategory = async (formData) => {
    const response = await api.post("/menu/category", formData, {
        headers: { "Content-Type": "multipart/form-data" }
    });
    return response.data;
};

export const updateCategory = async (id, formData) => {
    const response = await api.put(`/menu/category/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
    });
    return response.data;
};

export const deleteCategory = async (id) => {
    const response = await api.delete(`/menu/category/${id}`);
    return response.data;
};

// --- Items ---
export const getMenuItems = async (params = {}) => {
    // Params: page, limit, search, categoryId, isVeg, isAvailable
    // Convert params to query string
    const query = new URLSearchParams(params).toString();
    const response = await api.get(`/menu/items?${query}`);
    return response.data;
};

export const createMenuItem = async (formData) => {
    const response = await api.post("/menu/item", formData, {
        headers: { "Content-Type": "multipart/form-data" }
    });
    return response.data;
};

export const getMenuItem = async (id) => {
    const response = await api.get(`/menu/item/${id}`);
    return response.data;
};

export const updateMenuItem = async (id, formData) => {
    const response = await api.put(`/menu/item/${id}`, formData, {
        headers: { "Content-Type": "multipart/form-data" }
    });
    return response.data;
};

export const deleteMenuItem = async (id) => {
    const response = await api.delete(`/menu/item/${id}`);
    return response.data;
};
