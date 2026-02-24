import api from "../utils/axios";
export const List = async (values, role="admin", path="gallery") => {
    return await api.post(`${path}/list`, values, { role });
}
