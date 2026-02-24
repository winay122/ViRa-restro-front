import { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import PageMeta from "../../../../components/common/PageMeta";
import PageBreadcrumb from "../../../../components/common/PageBreadcrumb";
import ComponentCard from "../../../../components/common/ComponentCard";
import Label from "../../../../components/form/Label";
import Input from "../../../../components/form/input/Input";
import Button from "../../../../components/ui/button/Button";
import { getRestaurantById, updateRestaurant } from "../../services/restaurantService";
import { FaCloudUploadAlt } from "react-icons/fa";
import Swal from "sweetalert2";


export default function EditRestaurant() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [initialLoading, setInitialLoading] = useState(true);
    const [logoPreview, setLogoPreview] = useState(null);
    const [coverPreview, setCoverPreview] = useState(null);

    const fetchRestaurant = async () => {
        try {
            const response = await getRestaurantById(id);
            if (response.success) {
                formik.setValues(response.data);
                if (response.data.logo) {
                    setLogoPreview(response.data.logo);
                }
                if (response.data.coverImage) {
                    setCoverPreview(response.data.coverImage);
                }
            }
        } catch (error) {
            Swal.fire("Error", "Failed to fetch restaurant details", "error");
            navigate("/admin/restaurant/list");
        } finally {
            setInitialLoading(false);
        }
    };

    useEffect(() => {
        if (id) fetchRestaurant();
    }, [id]);

    const FILE_SIZE = 5 * 1024 * 1024; // 5MB
    const SUPPORTED_FORMATS = ["image/jpg", "image/jpeg", "image/png", "image/webp"];

    const formik = useFormik({
        initialValues: {
            name: "",
            slug: "",
            primaryColor: "#000000",
            email: "",
            phone: "",
            address: "",
            address: "", // Duplicate key in original, ignoring fix for now or fixing implicitly
            status: "ACTIVE",
            logo: null,
            coverImage: null,
        },
        validationSchema: Yup.object({
            name: Yup.string().required("Name is required"),
            slug: Yup.string().required("Slug is required"),
            primaryColor: Yup.string().required("Color is required"),
            email: Yup.string().email("Invalid email address"),
            logo: Yup.mixed()
                .nullable()
                .test("fileSize", "File too large (max 5MB)", (value) => {
                    if (!value || typeof value === 'string') return true;
                    return value.size <= FILE_SIZE;
                })
                .test("fileType", "Unsupported Format", (value) => {
                    if (!value || typeof value === 'string') return true;
                    return SUPPORTED_FORMATS.includes(value.type);
                }),
            coverImage: Yup.mixed()
                .nullable()
                .test("fileSize", "File too large (max 5MB)", (value) => {
                    if (!value || typeof value === 'string') return true;
                    return value.size <= FILE_SIZE;
                })
                .test("fileType", "Unsupported Format", (value) => {
                    if (!value || typeof value === 'string') return true;
                    return SUPPORTED_FORMATS.includes(value.type);
                }),
        }),
        onSubmit: async (values) => {
            setLoading(true);
            const formData = new FormData();
            Object.keys(values).forEach(key => {
                if (key === 'logo' || key === 'coverImage') {
                    if (values[key] instanceof File) {
                        formData.append(key, values[key]);
                    }
                    // If string (existing URL), we don't need to send it, backend won't touch it.
                    // Or we can send it, but multer won't see it as file.
                } else {
                    formData.append(key, values[key]);
                }
            });

            try {
                const response = await updateRestaurant(id, formData);
                console.log("edit response", response);
                await Swal.fire({
                    title: "Success",
                    text: response.message || "Restaurant updated successfully",
                    icon: "success",
                    timer: 1500,
                    showConfirmButton: false
                });
                navigate("/admin/restaurant/list");
            } catch (error) {
                Swal.fire("Error", error.response?.data?.message || "Failed to update restaurant", "error");
            } finally {
                setLoading(false);
            }
        },
    });

    if (initialLoading) return <div>Loading...</div>;

    return (
        <>
            <PageMeta title="Edit Restaurant | Admin" description="Edit restaurant" />
            <PageBreadcrumb
                items={[
                    { title: "Restaurants", to: "/admin/restaurant/list" },
                    { title: "Edit", to: `/admin/restaurant/edit/${id}` },
                ]}
            />

            <ComponentCard title="Edit Restaurant">
                <form onSubmit={formik.handleSubmit}>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div>
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                name="name"
                                type="text"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.name}
                                error={formik.touched.name && formik.errors.name}
                            />
                        </div>
                        <div>
                            <Label htmlFor="slug">Slug (URL)</Label>
                            <Input
                                id="slug"
                                name="slug"
                                type="text"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.slug}
                                error={formik.touched.slug && formik.errors.slug}
                            />
                        </div>
                        <div>
                            <Label htmlFor="primaryColor">Theme Color</Label>
                            <Input
                                id="primaryColor"
                                name="primaryColor"
                                type="color"
                                className="h-12 w-full p-1 cursor-pointer"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.primaryColor}
                                error={formik.touched.primaryColor && formik.errors.primaryColor}
                            />
                        </div>
                        <div>
                            <Label htmlFor="status">Status</Label>
                            <select
                                id="status"
                                name="status"
                                className="w-full rounded-lg border border-gray-300 bg-transparent px-4 py-2.5 text-black outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500 dark:border-gray-600 dark:bg-gray-800 dark:text-white dark:focus:border-brand-500"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.status}
                            >
                                <option value="ACTIVE">Active</option>
                                <option value="INACTIVE">Inactive</option>
                                <option value="SUSPENDED">Suspended</option>
                            </select>
                        </div>
                        <div>
                            <Label htmlFor="email">Email</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.email}
                            />
                        </div>
                        <div>
                            <Label htmlFor="phone">Phone</Label>
                            <Input
                                id="phone"
                                name="phone"
                                type="text"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.phone}
                            />
                        </div>
                        <div className="md:col-span-2">
                            <Label htmlFor="address">Address</Label>
                            <Input
                                id="address"
                                name="address"
                                type="text"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.address}
                            />
                        </div>
                    </div>
                    {/* Image Uploads */}
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
                        <div>
                            <Label>Logo</Label>
                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors relative mt-2">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.currentTarget.files[0];
                                        if (file) {
                                            formik.setFieldValue("logo", file);
                                            setLogoPreview(URL.createObjectURL(file));
                                        }
                                    }}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                {logoPreview ? (
                                    <img src={logoPreview} alt="Preview" className="h-32 mx-auto object-contain rounded-lg" />
                                ) : (
                                    <div className="flex flex-col items-center text-gray-500 py-4">
                                        <FaCloudUploadAlt className="text-3xl mb-2" />
                                        <span className="text-sm">Click to upload Logo</span>
                                    </div>
                                )}
                            </div>
                            {formik.touched.logo && formik.errors.logo && (
                                <div className="text-red-500 text-xs mt-1">{formik.errors.logo}</div>
                            )}
                        </div>
                        <div>
                            <Label>Cover Image</Label>
                            <div className="border-2 border-dashed border-gray-300 rounded-xl p-4 text-center cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors relative mt-2">
                                <input
                                    type="file"
                                    accept="image/*"
                                    onChange={(e) => {
                                        const file = e.currentTarget.files[0];
                                        if (file) {
                                            formik.setFieldValue("coverImage", file);
                                            setCoverPreview(URL.createObjectURL(file));
                                        }
                                    }}
                                    className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                                />
                                {coverPreview ? (
                                    <img src={coverPreview} alt="Preview" className="h-32 mx-auto object-cover rounded-lg" />
                                ) : (
                                    <div className="flex flex-col items-center text-gray-500 py-4">
                                        <FaCloudUploadAlt className="text-3xl mb-2" />
                                        <span className="text-sm">Click to upload Cover</span>
                                    </div>
                                )}
                            </div>
                            {formik.touched.coverImage && formik.errors.coverImage && (
                                <div className="text-red-500 text-xs mt-1">{formik.errors.coverImage}</div>
                            )}
                        </div>
                    </div>

                    <div className="mt-6 flex justify-end gap-4">
                        <Button variant="outline" type="button" onClick={() => navigate("/admin/restaurant/list")}>
                            Cancel
                        </Button>
                        <Button variant="primary" type="submit" disabled={loading}>
                            {loading ? "Updating..." : "Update Restaurant"}
                        </Button>
                    </div>
                </form>
            </ComponentCard>
        </>
    );
}
