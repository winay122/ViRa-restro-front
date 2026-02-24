import api from "../../../utils/axios";

export const getTables = async () => {
    try {
        const response = await api.get("/table");
        return response;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const getTableById = async (id) => {
    try {
        const response = await api.get(`/table/${id}`);
        return response;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const createTable = async (data) => {
    try {
        const response = await api.post("/table", data);
        return response;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const updateTable = async (id, data) => {
    try {
        const response = await api.put(`/table/${id}`, data);
        return response;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};

export const deleteTable = async (id) => {
    try {
        const response = await api.delete(`/table/${id}`);
        return response;
    } catch (error) {
        throw error.response?.data || error.message;
    }
};
