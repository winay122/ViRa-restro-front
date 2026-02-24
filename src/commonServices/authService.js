import api from "../utils/axios";

export const login = async (values, role = "admin") => {
    if (role === "admin")
        return await api.post(`/admin/login`, values, { role: "admin" });
    else
        return await api.post(`auth/login`, values, { role: "admin" }); // User/Restaurant login also goes to generic auth, usually handled as admin role context for initial token ref
}

export const forgetPassword = async (values, role = "admin") => {
    if (role === "admin")
        return await api.post(`/admin/forgot-password`, values, { role });
    else
        return await api.post(`auth/forgot-password`, values, { role });
}
export const resetPassword = async (values, role = "admin") => {
    if (role === "admin")
        return await api.post(`/admin/reset-password`, values, { role });
    else
        return await api.post(`auth/reset-password`, values, { role });
}
