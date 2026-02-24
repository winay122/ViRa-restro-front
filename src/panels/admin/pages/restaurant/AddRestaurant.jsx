import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import PageMeta from "../../../../components/common/PageMeta";
import PageBreadcrumb from "../../../../components/common/PageBreadcrumb";
import ComponentCard from "../../../../components/common/ComponentCard";
import Label from "../../../../components/form/Label";
import Input from "../../../../components/form/input/Input";
import Button from "../../../../components/ui/button/Button";
import { createRestaurant } from "../../services/restaurantService";
import Swal from "sweetalert2";
import { FaCloudUploadAlt } from "react-icons/fa";

export default function AddRestaurant() {
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [logoPreview, setLogoPreview] = useState(null);
    const [coverPreview, setCoverPreview] = useState(null);

    const formik = useFormik({
        initialValues: {
            name: "",
            slug: "",
            primaryColor: "#465fff", // Default Brand Blue
            email: "",
            phone: "",
            address: "",
            status: "ACTIVE",
            logo: null,
            coverImage: null,
            ownerName: "",
            ownerEmail: "",
            ownerPassword: "",
            confirmPassword: "",
        },
        validationSchema: Yup.object({
            name: Yup.string().required("Name is required"),
            slug: Yup.string().required("Slug is required"),
            primaryColor: Yup.string().required("Color is required"),
            email: Yup.string().email("Invalid email address"),
            ownerName: Yup.string().required("Owner Name is required"),
            ownerEmail: Yup.string().email("Invalid email").required("Owner Email is required"),
            ownerPassword: Yup.string().min(6, "Min 6 characters").required("Password is required"),
            confirmPassword: Yup.string()
                .oneOf([Yup.ref('ownerPassword'), null], 'Passwords must match')
                .required('Confirm Password is required'),
            logo: Yup.mixed()
                .nullable()
                .test("fileSize", "File too large (max 5MB)", (value) => {
                    if (!value || typeof value === 'string') return true;
                    return value.size <= 5 * 1024 * 1024;
                })
                .test("fileType", "Unsupported Format", (value) => {
                    if (!value || typeof value === 'string') return true;
                    return ["image/jpg", "image/jpeg", "image/png", "image/webp"].includes(value.type);
                }),
            coverImage: Yup.mixed()
                .nullable()
                .test("fileSize", "File too large (max 5MB)", (value) => {
                    if (!value || typeof value === 'string') return true;
                    return value.size <= 5 * 1024 * 1024;
                })
                .test("fileType", "Unsupported Format", (value) => {
                    if (!value || typeof value === 'string') return true;
                    return ["image/jpg", "image/jpeg", "image/png", "image/webp"].includes(value.type);
                }),
        }),
        onSubmit: async (values) => {
            setLoading(true);
            const formData = new FormData();
            Object.keys(values).forEach(key => {
                if (key === 'confirmPassword') return; // Skip confirmPassword
                if (key === 'logo' || key === 'coverImage') {
                    if (values[key]) formData.append(key, values[key]);
                } else {
                    formData.append(key, values[key]);
                }
            });

            try {
                await createRestaurant(formData);
                Swal.fire("Success", "Restaurant created successfully", "success");
                navigate("/admin/restaurant/list");
            } catch (error) {
                let errorMessage = error.response?.data?.message || "Failed to create restaurant";
                if (error.response?.data?.data && Array.isArray(error.response.data.data)) {
                    errorMessage = error.response.data.data.map(e => `${e.message}`).join('\n');
                }
                Swal.fire("Error", errorMessage, "error");
            } finally {
                setLoading(false);
            }
        },
    });

    return (
        <>
            <PageMeta title="Add Restaurant | Admin" description="Add new restaurant" />
            <PageBreadcrumb
                items={[
                    { title: "Restaurants", to: "/admin/restaurant/list" },
                    { title: "Add", to: "/admin/restaurant/add" },
                ]}
            />

            <ComponentCard title="Add New Restaurant">
                <form onSubmit={formik.handleSubmit}>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div>
                            <Label htmlFor="name">Name</Label>
                            <Input
                                id="name"
                                name="name"
                                type="text"
                                placeholder="Restaurant Name"
                                onChange={(e) => {
                                    formik.handleChange(e);
                                    // Auto-generate slug
                                    const slug = e.target.value.toLowerCase().replace(/ /g, '-').replace(/[^\w-]+/g, '');
                                    formik.setFieldValue('slug', slug);
                                }}
                                onBlur={formik.handleBlur}
                                value={formik.values.name}
                                error={formik.touched.name && Boolean(formik.errors.name)}
                                hint={formik.touched.name && formik.errors.name}
                            />
                        </div>
                        <div>
                            <Label htmlFor="slug">Slug (URL)</Label>
                            <Input
                                id="slug"
                                name="slug"
                                type="text"
                                placeholder="restaurant-slug"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.slug}
                                error={formik.touched.slug && Boolean(formik.errors.slug)}
                                hint={formik.touched.slug && formik.errors.slug}
                            />
                        </div>
                        <div>
                            <Label htmlFor="primaryColor">Theme Color (Primary)</Label>
                            <Input
                                id="primaryColor"
                                name="primaryColor"
                                type="color"
                                className="h-12 w-full p-1 cursor-pointer"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.primaryColor}
                                error={formik.touched.primaryColor && Boolean(formik.errors.primaryColor)}
                                hint={formik.touched.primaryColor && formik.errors.primaryColor}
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
                            <Label htmlFor="email">Restaurant Contact Email (Public)</Label>
                            <Input
                                id="email"
                                name="email"
                                type="email"
                                placeholder="info@restaurant.com"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.email}
                                error={formik.touched.email && Boolean(formik.errors.email)}
                                hint={formik.touched.email && formik.errors.email}
                            />
                            <p className="text-xs text-gray-500 mt-1">Displayed on public profile (not for login).</p>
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
                                error={formik.touched.phone && Boolean(formik.errors.phone)}
                                hint={formik.touched.phone && formik.errors.phone}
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
                                error={formik.touched.address && Boolean(formik.errors.address)}
                                hint={formik.touched.address && formik.errors.address}
                            />
                        </div>
                    </div>

                    <div className="h-px bg-gray-100 dark:bg-gray-700 my-6"></div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Owner Credentials</h3>
                    <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
                        <div>
                            <Label htmlFor="ownerName">Owner Name</Label>
                            <Input
                                id="ownerName"
                                name="ownerName"
                                type="text"
                                placeholder="Full Name"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.ownerName}
                                error={formik.touched.ownerName && Boolean(formik.errors.ownerName)}
                                hint={formik.touched.ownerName && formik.errors.ownerName}
                            />
                        </div>
                        <div>
                            <Label htmlFor="ownerEmail">Login Email</Label>
                            <Input
                                id="ownerEmail"
                                name="ownerEmail"
                                type="email"
                                placeholder="admin@restaurant.com"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.ownerEmail}
                                error={formik.touched.ownerEmail && Boolean(formik.errors.ownerEmail)}
                                hint={formik.touched.ownerEmail && formik.errors.ownerEmail}
                            />
                            <p className="text-xs text-gray-500 mt-1">Used to log in to the Restaurant Dashboard.</p>
                        </div>
                        <div>
                            <Label htmlFor="ownerPassword">Password</Label>
                            <Input
                                id="ownerPassword"
                                name="ownerPassword"
                                type="password"
                                placeholder="******"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.ownerPassword}
                                error={formik.touched.ownerPassword && Boolean(formik.errors.ownerPassword)}
                                hint={formik.touched.ownerPassword && formik.errors.ownerPassword}
                            />
                        </div>
                        <div>
                            <Label htmlFor="confirmPassword">Confirm Password</Label>
                            <Input
                                id="confirmPassword"
                                name="confirmPassword"
                                type="password"
                                placeholder="******"
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                value={formik.values.confirmPassword}
                                error={formik.touched.confirmPassword && Boolean(formik.errors.confirmPassword)}
                                hint={formik.touched.confirmPassword && formik.errors.confirmPassword}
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
                            {loading ? "Creating..." : "Create Restaurant"}
                        </Button>
                    </div>
                </form>
            </ComponentCard>
        </>
    );
}
