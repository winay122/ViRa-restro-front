import React, { useState, useEffect } from "react";
import PageHeader from "../../components/shared/PageHeader";
import DataTable from "../../components/shared/DataTable";
import { FaLayerGroup, FaSave, FaCloudUploadAlt, FaTimes } from "react-icons/fa";
import { getCategories, createCategory, updateCategory, deleteCategory } from "../../services/menuService";
import Swal from "sweetalert2";
import Button from "../../../../components/ui/button/Button";
import { useFormik } from "formik";
import * as Yup from "yup";
import { SWAL_SETTINGS } from "../../../../utils/Constants";

export default function Categories() {
    const [categories, setCategories] = useState([]);
    const [loading, setLoading] = useState(false);
    const [showModal, setShowModal] = useState(false);
    const [imagePreview, setImagePreview] = useState(null);
    const [editingCategory, setEditingCategory] = useState(null); // ID of category being edited

    useEffect(() => {
        fetchCategories();
    }, []);

    const fetchCategories = async () => {
        setLoading(true);
        try {
            const res = await getCategories();
            const data = Array.isArray(res) ? res : (res.items || []);
            setCategories(data);
        } catch (error) {
            console.error("Failed to fetch categories", error);
        } finally {
            setLoading(false);
        }
    };

    const getImageUrl = (path) => {
        if (!path) return null;
        if (path.startsWith("http")) return path;
        // Ensure path does / does not start with slash as needed by backend
        const cleanPath = path.startsWith("/") ? path : `/${path}`;
        return `${import.meta.env.VITE_API_URL.replace('/api', '')}${cleanPath}`;
    };

    const columns = [
        {
            header: "Category Name",
            accessor: "name",
            render: (row) => (
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-lg bg-gray-200 shrink-0 overflow-hidden">
                        {row.imageUrl ? (
                            <img src={getImageUrl(row.imageUrl)} alt={row.name} className="w-full h-full object-cover" />
                        ) : (
                            <img src={`https://placehold.co/100x100?text=${row.name.charAt(0)}`} alt={row.name} className="w-full h-full object-cover" />
                        )}
                    </div>
                    <span className="font-bold text-gray-800 dark:text-gray-200">{row.name}</span>
                </div>
            )
        },
        { header: "Total Items", accessor: "items", render: (row) => <span className="px-2 py-1 rounded bg-gray-100 text-xs font-semibold text-gray-600 dark:bg-gray-700 dark:text-gray-300">{row.items?.length || 0} items</span> },
        {
            header: "Status",
            accessor: "status",
            render: (row) => (
                <span className="px-2 py-1 rounded text-xs font-bold uppercase tracking-wide bg-green-50 text-green-600 dark:bg-green-500/10 dark:text-green-400">
                    Active
                </span>
            )
        },
    ];

    const handleDelete = async (row) => {
        const result = await Swal.fire({
            title: "Delete Category?",
            text: `This will permanently delete the category and all ${row.items?.length || 0} items in it!`,
            icon: "warning",
            showCancelButton: true,
            confirmButtonText: "Yes, delete everything!"
        });

        if (result.isConfirmed) {
            try {
                await deleteCategory(row.id);
                Swal.fire({ ...SWAL_SETTINGS, title: "Deleted!", text: "Category deleted.", icon: "success" });
                fetchCategories();
            } catch (error) {
                Swal.fire({ ...SWAL_SETTINGS, title: "Error", text: "Failed to delete category.", icon: "error" });
            }
        }
    };

    const handleEdit = (row) => {
        console.log("Edit clicked", row);
        // setEditingCategory(row.id); // No longer needed for logic, maybe for title?
        setEditingCategory(row.id); // Keeping for title
        formik.setValues({
            id: row.id,
            name: row.name,
            image: null
        });
        setImagePreview(getImageUrl(row.imageUrl));
        setShowModal(true);
    };

    const handleCloseModal = () => {
        setShowModal(false);
        setEditingCategory(null);
        formik.resetForm();
        setImagePreview(null);
    }

    const FILE_SIZE = 5 * 1024 * 1024; // 5MB
    const SUPPORTED_FORMATS = ["image/jpg", "image/jpeg", "image/png", "image/webp"];

    const formik = useFormik({
        initialValues: {
            id: null,
            name: "",
            image: null
        },
        validationSchema: Yup.object().shape({
            name: Yup.string().required("Name is required"),
            image: Yup.mixed()
                .test("required", "Image is required", function (value) {
                    // Logic: If we have an ID (Edit mode), image is optional. If no ID (Create), image is required.
                    // Access sibling field 'id' via this.parent
                    if (this.parent.id) return true; // Edit mode: valid even if null
                    return !!value; // Create mode: must have value
                })
                .test("fileSize", "File too large (max 5MB)", (value) => {
                    if (!value) return true; // Optional logic handles null
                    return value.size <= FILE_SIZE;
                })
                .test("fileFormat", "Unsupported Format", (value) => {
                    if (!value) return true;
                    return SUPPORTED_FORMATS.includes(value.type);
                })
        }),
        onSubmit: async (values, { resetForm }) => {
            console.log("Form submitting...", values);
            const formData = new FormData();
            formData.append("name", values.name);
            if (values.image) {
                formData.append("image", values.image);
            }

            try {
                if (values.id) {
                    console.log("Calling updateCategory for ID:", values.id);
                    await updateCategory(values.id, formData);
                    Swal.fire({ ...SWAL_SETTINGS, title: "Updated", text: "Category updated successfully", icon: "success" });
                } else {
                    console.log("Calling createCategory...");
                    await createCategory(formData);
                    Swal.fire({ ...SWAL_SETTINGS, title: "Success", text: "Category created successfully", icon: "success" });
                }
                handleCloseModal();
                fetchCategories();
            } catch (error) {
                console.error("Submit error", error);
                Swal.fire({ ...SWAL_SETTINGS, title: "Error", text: error.message || "Operation failed", icon: "error" });
            }
        }
    });

    const handleImageChange = (e) => {
        const file = e.currentTarget.files[0];
        if (file) {
            formik.setFieldValue("image", file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    return (
        <div>
            <PageHeader
                title="Menu Categories"
                subtitle="Organize your menu structure."
                icon={<FaLayerGroup />}
                onAdd={() => {
                    setEditingCategory(null);
                    formik.resetForm();
                    setImagePreview(null);
                    setShowModal(true);
                }}
                addLabel="New Category"
            />

            <DataTable
                columns={columns}
                data={categories}
                loading={loading}
                onEdit={handleEdit}
                onDelete={handleDelete}
            />

            {/* Add/Edit Category Modal */}
            {showModal && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm p-4">
                    <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-md overflow-hidden animate-fade-in-up">
                        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700">
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                                {editingCategory ? "Edit Category" : "Add New Category"}
                            </h3>
                            <button onClick={handleCloseModal} className="text-gray-500 hover:text-gray-700 dark:hover:text-gray-300">
                                <FaTimes />
                            </button>
                        </div>
                        <form onSubmit={formik.handleSubmit} className="p-4 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category Name</label>
                                <input
                                    type="text"
                                    name="name"
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    value={formik.values.name}
                                    className="w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-brand-500 focus:ring-4 focus:ring-brand-500/10 outline-none transition-all dark:bg-gray-900 dark:border-gray-700 dark:text-white"
                                    placeholder="e.g. Starters"
                                />
                                {formik.touched.name && formik.errors.name ? <div className="text-red-500 text-xs mt-1">{formik.errors.name}</div> : null}
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">Category Image</label>
                                <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors relative h-32 flex items-center justify-center overflow-hidden">
                                    <input
                                        type="file"
                                        accept="image/*"
                                        onChange={handleImageChange}
                                        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                                    />
                                    {imagePreview ? (
                                        <div className="absolute inset-0 w-full h-full z-10 pointer-events-none">
                                            <img src={imagePreview} alt="Preview" className="h-full w-full object-contain rounded-lg" />
                                            <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity rounded-lg">
                                                <span className="text-white text-xs font-bold">Change Image</span>
                                            </div>
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center text-gray-500 z-10 pointer-events-none">
                                            <FaCloudUploadAlt className="text-2xl mb-1" />
                                            <span className="text-xs">Upload image</span>
                                        </div>
                                    )}
                                </div>
                                {formik.touched.image && formik.errors.image ? <div className="text-red-500 text-xs mt-1">{formik.errors.image}</div> : null}
                            </div>

                            <div className="flex justify-end gap-3 mt-6">
                                <button
                                    type="button"
                                    onClick={handleCloseModal}
                                    className="px-5 py-2.5 rounded-xl border border-gray-200 text-gray-700 hover:bg-gray-50 dark:border-gray-700 dark:text-gray-300 dark:hover:bg-gray-800 transition-colors font-medium"
                                >
                                    Cancel
                                </button>
                                {console.log("formik.values", formik.values)}
                                <button
                                    type="submit"
                                    disabled={formik.isSubmitting}
                                    className="px-5 py-2.5 rounded-xl bg-brand-500 text-white hover:bg-brand-600 shadow-lg shadow-brand-500/20 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-bold flex items-center gap-2"
                                >
                                    {formik.isSubmitting ? (
                                        <>
                                            <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                                            Saving...
                                        </>
                                    ) : (
                                        <>
                                            <FaSave />
                                            {formik.values.id ? "Update Category" : "Save Category"}
                                        </>
                                    )}
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
        </div>
    );
}
