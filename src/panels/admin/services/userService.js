import api from "../../../utils/axios";

export const getAllUsers = async (params) => {
    return await api.get("/admin/customers", { params, role: "admin" });
};
