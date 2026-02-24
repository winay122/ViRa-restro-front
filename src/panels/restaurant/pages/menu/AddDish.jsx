
import React, { useState, useEffect } from "react";
import { useNavigate, useParams, useLocation } from "react-router-dom";
import { useFormik, FieldArray, FormikProvider } from "formik";
import * as Yup from "yup";
import PageHeader from "../../components/shared/PageHeader";
import Button from "../../../../components/ui/button/Button";
import Input from "../../../../components/form/input/Input";
import Label from "../../../../components/form/Label";
import { FaSave, FaArrowLeft, FaCloudUploadAlt, FaTrash, FaPlus, FaPepperHot, FaLeaf, FaDrumstickBite, FaStar, FaEdit } from "react-icons/fa";
import { createMenuItem, updateMenuItem, getCategories, getMenuItem } from "../../services/menuService";
import Swal from "sweetalert2";
import { SWAL_SETTINGS } from "../../../../utils/Constants";

export default function AddDish() {
    const navigate = useNavigate();
    const { id } = useParams();
    const location = useLocation();
    const isViewMode = location.pathname.includes("/view/");
    const isEditMode = location.pathname.includes("/edit/") || !!id;

    const [categories, setCategories] = useState([]);
    const [imagePreview, setImagePreview] = useState(null);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        fetchResources();
    }, [id]);

    const fetchResources = async () => {
        setLoading(true);
        try {
            // Fetch Categories
            const res = await getCategories();
            setCategories(Array.isArray(res) ? res : []);

            // Fetch Item if Editing/Viewing
            if (id) {
                const item = await getMenuItem(id);
                if (item) {
                    populateForm(item);
                } else {
                    Swal.fire("Error", "Item not found", "error");
                    navigate("/restaurant/menu/items");
                }
            }
        } catch (error) {
            console.error("Failed to fetch resources", error);
            Swal.fire("Error", "Failed to load data", "error");
        } finally {
            setLoading(false);
        }
    };

    const populateForm = (item) => {
        formik.setValues({
            name: item.name || "",
            categoryId: item.categoryId || "",
            description: item.description || "",
            image: null, // Don't set file object from URL
            isVeg: item.isVeg ?? true,
            containsEgg: item.containsEgg ?? false,
            isRecommended: item.isRecommended ?? false,
            spiceLevel: item.spiceLevel ?? 0,
            preparationTime: item.preparationTime ?? 15,
            calories: item.calories ?? 0,
            price: item.price ?? 0,
            discountPrice: item.discountPrice ?? 0,
            variants: item.variants || [],
            addons: item.addons || [],
            tags: Array.isArray(item.tags) ? item.tags.join(", ") : (item.tags || "")
        });

        if (item.imageUrl) {
            if (item.imageUrl.startsWith("http")) {
                setImagePreview(item.imageUrl);
            } else {
                const cleanPath = item.imageUrl.replace("public\\", "").replace("public/", "");
                const normalizedPath = cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`;
                const baseUrl = import.meta.env.VITE_API_URL?.replace('/api', '') || "";
                setImagePreview(`${baseUrl}${normalizedPath}`);
            }
        }
    };

    const formik = useFormik({
        initialValues: {
            name: "",
            categoryId: "",
            description: "",
            image: null,
            isVeg: true,
            containsEgg: false,
            isRecommended: false,
            spiceLevel: 0,
            preparationTime: 15,
            calories: 0,
            price: 0,
            discountPrice: 0,
            variants: [],
            addons: [],
            tags: ""
        },
        validationSchema: Yup.object({
            name: Yup.string().required("Name is required"),
            categoryId: Yup.string().required("Category is required"),
            price: Yup.number().min(0, "Price must be positive").required("Base Price is required"),
            variants: Yup.array().of(
                Yup.object().shape({
                    name: Yup.string().required("Variant Name required"),
                    price: Yup.number().min(0).required("Price required")
                })
            ),
            addons: Yup.array().of(
                Yup.object().shape({
                    name: Yup.string().required("Addon Name required"),
                    price: Yup.number().min(0).required("Price required")
                })
            )
        }),
        onSubmit: async (values) => {
            if (isViewMode) return; // Prevent submit in view mode

            const formData = new FormData();
            formData.append("name", values.name);
            formData.append("categoryId", values.categoryId);
            formData.append("description", values.description);
            formData.append("price", values.price);
            if (values.discountPrice) formData.append("discountPrice", values.discountPrice);

            formData.append("isVeg", values.isVeg);
            formData.append("containsEgg", values.containsEgg);
            formData.append("isRecommended", values.isRecommended);
            formData.append("spiceLevel", values.spiceLevel);
            formData.append("preparationTime", values.preparationTime);
            formData.append("calories", values.calories);

            formData.append("variants", JSON.stringify(values.variants));
            formData.append("addons", JSON.stringify(values.addons));

            const tagsArray = values.tags.split(',').map(t => t.trim()).filter(t => t);
            formData.append("tags", JSON.stringify(tagsArray));

            if (values.image) {
                formData.append("image", values.image);
            }

            try {
                if (id) {
                    await updateMenuItem(id, formData);
                    Swal.fire({ ...SWAL_SETTINGS, title: "Updated", text: "Dish updated successfully", icon: "success" });
                } else {
                    await createMenuItem(formData);
                    Swal.fire({ ...SWAL_SETTINGS, title: "Success", text: "Dish added successfully", icon: "success" });
                }
                navigate("/restaurant/menu/items");
            } catch (error) {
                Swal.fire({ ...SWAL_SETTINGS, title: "Error", text: error.message || "Failed to save dish", icon: "error" });
            }
        }
    });

    const handleImageChange = (e) => {
        if (isViewMode) return;
        const file = e.currentTarget.files[0];
        if (file) {
            formik.setFieldValue("image", file);
            setImagePreview(URL.createObjectURL(file));
        }
    };

    if (loading) {
        return (
            <div className="flex items-center justify-center min-h-screen">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
            </div>
        );
    }

    return (
        <div className="max-w-5xl mx-auto pb-10">
            <button
                onClick={() => navigate("/restaurant/menu/items")}
                className="mb-4 flex items-center gap-2 text-sm text-gray-500 hover:text-brand-600 transition-colors"
            >
                <FaArrowLeft /> Back to Menu
            </button>

            <PageHeader
                title={isViewMode ? "Dish Details" : (id ? "Edit Dish" : "Add New Dish")}
                subtitle={isViewMode ? "View full details of this item." : "Create or update dish details."}
                action={isViewMode && (
                    <Button onClick={() => navigate(`/restaurant/menu/edit/${id}`)}>
                        <FaEdit className="mr-2" /> Edit Dish
                    </Button>
                )}
            />

            <div className="mt-6 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 md:p-8">
                <FormikProvider value={formik}>
                    <form className="space-y-8" onSubmit={formik.handleSubmit}>

                        {/* --- TOP SECTION: IMAGES & BASIC INFO --- */}
                        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                            {/* Image Upload */}
                            <div className="lg:col-span-1">
                                <Label>Dish Image</Label>
                                <div className={`border-2 ${isViewMode ? 'border-transparent' : 'border-dashed border-gray-300 dark:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700'} rounded-xl p-4 text-center relative h-64 flex items-center justify-center overflow-hidden transition-colors`}>
                                    {!isViewMode && (
                                        <input
                                            type="file"
                                            accept="image/*"
                                            onChange={handleImageChange}
                                            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-20"
                                        />
                                    )}
                                    {imagePreview ? (
                                        <div className="absolute inset-0 w-full h-full">
                                            <img src={imagePreview} alt="Preview" className="h-full w-full object-cover rounded-lg" />
                                            {!isViewMode && (
                                                <div className="absolute inset-0 bg-black/40 flex items-center justify-center opacity-0 hover:opacity-100 transition-opacity rounded-lg z-10 pointer-events-none">
                                                    <span className="text-white text-xs font-bold">Change Image</span>
                                                </div>
                                            )}
                                        </div>
                                    ) : (
                                        <div className="flex flex-col items-center text-gray-500">
                                            <FaCloudUploadAlt className="text-4xl mb-2 text-brand-500" />
                                            <span className="text-sm font-medium">{isViewMode ? "No Image" : "Click to upload image"}</span>
                                        </div>
                                    )}
                                </div>
                            </div>

                            {/* Basic Details */}
                            <div className="lg:col-span-2 space-y-5">
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                                    <div>
                                        <Label htmlFor="name">Dish Name</Label>
                                        <Input
                                            id="name"
                                            name="name"
                                            disabled={isViewMode}
                                            placeholder="e.g. Truffle Pasta"
                                            value={formik.values.name}
                                            onChange={formik.handleChange}
                                            error={formik.touched.name && Boolean(formik.errors.name)}
                                            className={isViewMode ? "!bg-gray-50 !border-transparent !text-gray-600 dark:!bg-gray-700/50 dark:!text-gray-400 dark:!border-transparent" : ""}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="categoryId">Category</Label>
                                        <select
                                            id="categoryId"
                                            name="categoryId"
                                            disabled={isViewMode}
                                            onChange={formik.handleChange}
                                            value={formik.values.categoryId}
                                            className={`w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-brand-500 outline-none dark:border-gray-700 dark:text-white ${isViewMode ? "!bg-gray-50 !border-transparent !text-gray-600 dark:!bg-gray-700/50 dark:!text-gray-400 dark:!border-transparent" : "bg-transparent"}`}
                                        >
                                            <option value="">Select Category</option>
                                            {categories.map(cat => (
                                                <option key={cat.id} value={cat.id}>{cat.name}</option>
                                            ))}
                                        </select>
                                    </div>
                                </div>

                                <div>
                                    <Label htmlFor="description">Description</Label>
                                    <textarea
                                        id="description"
                                        name="description"
                                        rows="3"
                                        disabled={isViewMode}
                                        onChange={formik.handleChange}
                                        value={formik.values.description}
                                        placeholder="Describe ingredients..."
                                        className={`w-full px-4 py-2.5 rounded-xl border border-gray-200 focus:border-brand-500 outline-none dark:border-gray-700 dark:text-white resize-none ${isViewMode ? "!bg-gray-50 !border-transparent !text-gray-600 dark:!bg-gray-700/50 dark:!text-gray-400 dark:!border-transparent" : "bg-transparent"}`}
                                    ></textarea>
                                </div>

                                <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
                                    <div>
                                        <Label htmlFor="price">Base Price ($)</Label>
                                        <Input
                                            type="number"
                                            id="price"
                                            name="price"
                                            disabled={isViewMode}
                                            value={formik.values.price}
                                            onChange={formik.handleChange}
                                            className={isViewMode ? "!bg-gray-50 !border-transparent !text-gray-600 dark:!bg-gray-700/50 dark:!text-gray-400 dark:!border-transparent" : ""}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="discountPrice">Offer Price ($)</Label>
                                        <Input
                                            type="number"
                                            id="discountPrice"
                                            disabled={isViewMode}
                                            name="discountPrice"
                                            value={formik.values.discountPrice}
                                            onChange={formik.handleChange}
                                            className={isViewMode ? "!bg-gray-50 !border-transparent !text-gray-600 dark:!bg-gray-700/50 dark:!text-gray-400 dark:!border-transparent" : ""}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="calories">Calories</Label>
                                        <Input
                                            type="number"
                                            id="calories"
                                            name="calories"
                                            disabled={isViewMode}
                                            value={formik.values.calories}
                                            onChange={formik.handleChange}
                                            className={isViewMode ? "!bg-gray-50 !border-transparent !text-gray-600 dark:!bg-gray-700/50 dark:!text-gray-400 dark:!border-transparent" : ""}
                                        />
                                    </div>
                                    <div>
                                        <Label htmlFor="preparationTime">Prep Time (min)</Label>
                                        <Input
                                            type="number"
                                            id="preparationTime"
                                            name="preparationTime"
                                            disabled={isViewMode}
                                            value={formik.values.preparationTime}
                                            onChange={formik.handleChange}
                                            className={isViewMode ? "!bg-gray-50 !border-transparent !text-gray-600 dark:!bg-gray-700/50 dark:!text-gray-400 dark:!border-transparent" : ""}
                                        />
                                    </div>
                                </div>
                            </div>
                        </div>

                        <hr className="border-gray-100 dark:border-gray-700" />

                        {/* --- ATTRIBUTES SECTION --- */}
                        <div>
                            <h3 className="text-lg font-bold text-gray-800 dark:text-white mb-4">Dish Attributes</h3>
                            <div className="flex flex-wrap gap-6">
                                {/* Diet Type */}
                                <div className="space-y-2">
                                    <Label>Dietary Preference</Label>
                                    <div className="flex items-center gap-4">
                                        <label className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${formik.values.isVeg ? 'bg-green-50 border-green-200 text-green-700 dark:bg-green-900/20 dark:border-green-800 dark:text-green-400' : 'bg-gray-50 border-gray-200 text-gray-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400'}`}>
                                            <input disabled={isViewMode} type="radio" name="isVeg" checked={formik.values.isVeg === true} onChange={() => formik.setFieldValue("isVeg", true)} className="hidden" />
                                            <FaLeaf /> Veg
                                        </label>
                                        <label className={`flex items-center gap-2 px-3 py-2 rounded-lg border transition-all ${!formik.values.isVeg ? 'bg-red-50 border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-800 dark:text-red-400' : 'bg-gray-50 border-gray-200 text-gray-500 dark:bg-gray-800 dark:border-gray-700 dark:text-gray-400'}`}>
                                            <input disabled={isViewMode} type="radio" name="isVeg" checked={formik.values.isVeg === false} onChange={() => formik.setFieldValue("isVeg", false)} className="hidden" />
                                            <FaDrumstickBite /> Non-Veg
                                        </label>
                                    </div>
                                </div>

                                {/* Contains Egg */}
                                <div className="space-y-2">
                                    <Label>Allergens</Label>
                                    <label className="flex items-center gap-2 mt-2">
                                        <input
                                            type="checkbox"
                                            name="containsEgg"
                                            disabled={isViewMode}
                                            checked={formik.values.containsEgg}
                                            onChange={formik.handleChange}
                                            className="w-4 h-4"
                                        />
                                        <span className="text-gray-700 dark:text-gray-300">Contains Egg</span>
                                    </label>
                                </div>

                                {/* Spice Level */}
                                <div className="space-y-2">
                                    <Label>Spice Level: {['None', 'Mild', 'Medium', 'Hot'][formik.values.spiceLevel]}</Label>
                                    <input
                                        type="range"
                                        name="spiceLevel"
                                        disabled={isViewMode}
                                        min="0"
                                        max="3"
                                        value={formik.values.spiceLevel}
                                        onChange={formik.handleChange}
                                        className="w-48 accent-brand-500 disabled:opacity-50"
                                    />
                                </div>

                                {/* Recommended */}
                                <div className="space-y-2">
                                    <Label>Status</Label>
                                    <label className="flex items-center gap-2 mt-2">
                                        <input
                                            type="checkbox"
                                            name="isRecommended"
                                            disabled={isViewMode}
                                            checked={formik.values.isRecommended}
                                            onChange={formik.handleChange}
                                            className="w-4 h-4"
                                        />
                                        <span className="flex items-center gap-1 text-gray-700 dark:text-gray-300">
                                            <FaStar className="text-yellow-400" /> Recommended
                                        </span>
                                    </label>
                                </div>
                            </div>
                        </div>

                        <hr className="border-gray-100 dark:border-gray-700" />

                        {/* --- DYNAMIC VARIANTS & ADDONS --- */}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                            {/* Variants */}
                            <div className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-5">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-bold text-gray-800 dark:text-white">Portion Sizes / Variants</h3>
                                    {!isViewMode && (
                                        <button
                                            type="button"
                                            onClick={() => formik.setFieldValue("variants", [...formik.values.variants, { name: "", price: 0 }])}
                                            className="text-xs flex items-center gap-1 bg-brand-100 text-brand-700 px-2 py-1 rounded hover:bg-brand-200"
                                        >
                                            <FaPlus /> Add Size
                                        </button>
                                    )}
                                </div>
                                <FieldArray name="variants">
                                    {({ remove }) => (
                                        <div className="space-y-3">
                                            {formik.values.variants.map((variant, index) => (
                                                <div key={index} className="flex gap-3 items-start">
                                                    <div className="flex-1">
                                                        <Input
                                                            name={`variants.${index}.name`}
                                                            disabled={isViewMode}
                                                            placeholder="Size Name"
                                                            value={variant.name}
                                                            onChange={formik.handleChange}
                                                            className={`h-9 text-sm ${isViewMode ? "!bg-white !border-transparent dark:!bg-gray-700/50 dark:!border-transparent dark:!text-gray-400" : ""}`}
                                                        />
                                                    </div>
                                                    <div className="w-24">
                                                        <Input
                                                            type="number"
                                                            name={`variants.${index}.price`}
                                                            disabled={isViewMode}
                                                            placeholder="Price"
                                                            value={variant.price}
                                                            onChange={formik.handleChange}
                                                            className={`h-9 text-sm ${isViewMode ? "!bg-white !border-transparent dark:!bg-gray-700/50 dark:!border-transparent dark:!text-gray-400" : ""}`}
                                                        />
                                                    </div>
                                                    {!isViewMode && (
                                                        <button type="button" onClick={() => remove(index)} className="mt-1.5 text-red-500 hover:text-red-700">
                                                            <FaTrash size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                            {formik.values.variants.length === 0 && (
                                                <p className="text-sm text-gray-400 italic text-center py-2">No variants added (Standard price applies)</p>
                                            )}
                                        </div>
                                    )}
                                </FieldArray>
                            </div>

                            {/* Addons */}
                            <div className="bg-gray-50 dark:bg-gray-700/30 rounded-xl p-5">
                                <div className="flex justify-between items-center mb-4">
                                    <h3 className="font-bold text-gray-800 dark:text-white">Extra Add-ons</h3>
                                    {!isViewMode && (
                                        <button
                                            type="button"
                                            onClick={() => formik.setFieldValue("addons", [...formik.values.addons, { name: "", price: 0 }])}
                                            className="text-xs flex items-center gap-1 bg-blue-100 text-blue-700 px-2 py-1 rounded hover:bg-blue-200"
                                        >
                                            <FaPlus /> Add Option
                                        </button>
                                    )}
                                </div>
                                <FieldArray name="addons">
                                    {({ remove }) => (
                                        <div className="space-y-3">
                                            {formik.values.addons.map((addon, index) => (
                                                <div key={index} className="flex gap-3 items-start">
                                                    <div className="flex-1">
                                                        <Input
                                                            name={`addons.${index}.name`}
                                                            disabled={isViewMode}
                                                            placeholder="Addon Name"
                                                            value={addon.name}
                                                            onChange={formik.handleChange}
                                                            className={`h-9 text-sm ${isViewMode ? "!bg-white !border-transparent dark:!bg-gray-700/50 dark:!border-transparent dark:!text-gray-400" : ""}`}
                                                        />
                                                    </div>
                                                    <div className="w-24">
                                                        <Input
                                                            type="number"
                                                            name={`addons.${index}.price`}
                                                            disabled={isViewMode}
                                                            placeholder="Price"
                                                            value={addon.price}
                                                            onChange={formik.handleChange}
                                                            className={`h-9 text-sm ${isViewMode ? "!bg-white !border-transparent dark:!bg-gray-700/50 dark:!border-transparent dark:!text-gray-400" : ""}`}
                                                        />
                                                    </div>
                                                    {!isViewMode && (
                                                        <button type="button" onClick={() => remove(index)} className="mt-1.5 text-red-500 hover:text-red-700">
                                                            <FaTrash size={14} />
                                                        </button>
                                                    )}
                                                </div>
                                            ))}
                                            {formik.values.addons.length === 0 && (
                                                <p className="text-sm text-gray-400 italic text-center py-2">No add-ons available</p>
                                            )}
                                        </div>
                                    )}
                                </FieldArray>
                            </div>
                        </div>

                        {/* Tags */}
                        <div>
                            <Label htmlFor="tags">Tags / Keywords</Label>
                            <Input
                                id="tags"
                                name="tags"
                                disabled={isViewMode}
                                placeholder="Separate by comma"
                                value={formik.values.tags}
                                onChange={formik.handleChange}
                                className={isViewMode ? "!bg-gray-50 !border-transparent !text-gray-600 dark:!bg-gray-700/50 dark:!text-gray-400 dark:!border-transparent" : ""}
                            />
                        </div>

                        {/* Actions */}
                        {!isViewMode && (
                            <div className="flex justify-end gap-4 border-t border-gray-100 dark:border-gray-700 pt-6">
                                <Button variant="outline" type="button" onClick={() => navigate(-1)}>Cancel</Button>
                                <Button type="submit" disabled={formik.isSubmitting} className="min-w-[150px]">
                                    <FaSave className="mr-2" /> {formik.isSubmitting ? "Saving..." : "Save Dish"}
                                </Button>
                            </div>
                        )}
                    </form>
                </FormikProvider>
            </div>
        </div>
    );
}
