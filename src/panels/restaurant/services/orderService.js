import api from "../../../utils/axios";

export const getOrders = async (params) => {
    return await api.get("/order", { params });
};

export const updateOrderStatus = async (id, status) => {
    return await api.patch(`/order/${id}/status`, { status });
};

export const getOrderStats = async () => {
    return await api.get("/order/stats");
};
