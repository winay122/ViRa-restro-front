import api from "../../../utils/axios";

// Base path for CMS endpoints
const CMS_API_PATH = "/admin/cms";

const role = "admin";

// Create a new CMS page
export const createCmsPage = async (data) => {
  return await api.post(`${CMS_API_PATH}/`, data, { role });
};

// Update an existing CMS page
export const updateCmsPage = async (id, data) => {
  return await api.put(`${CMS_API_PATH}/${id}`, data, { role });
};

// Get all CMS pages (supports query params for pagination/search if needed)
export const getAllCmsPages = async (params) => {
  return await api.get(`${CMS_API_PATH}/`, { params, role });
};

// Get a single CMS page by ID
export const getCmsPage = async (id) => {
  return await api.get(`${CMS_API_PATH}/${id}`, { role });
};

// Delete a CMS page
export const deleteCmsPage = async (id) => {
  return await api.delete(`${CMS_API_PATH}/${id}`, { role });
};

// Update page status (active/inactive)
export const updatePageStatus = async (id, status) => {
  return await api.patch(`${CMS_API_PATH}/${id}/status`, { status }, { role });
};
