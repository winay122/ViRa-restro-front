import api from "../../../utils/axios";
const role = "admin";

export const updateProfile = async (formData) => {
    return await api.put("/admin/profile", formData, { role });
};

export const updatePassword = async (formData) => {
    return await api.put("/admin/change-password", formData, { role });
};  