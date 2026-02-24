// src/panels/admin/pages/EditUser.jsx
import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import PageMeta from "../../../../components/common/PageMeta";
import PageBreadcrumb from "../../../../components/common/PageBreadcrumb";
import ComponentCard from "../../../../components/common/ComponentCard";
import Form from "../../../../components/form/Form";
import Label from "../../../../components/form/Label";
import Input from "../../../../components/form/input/Input";
import Button from "../../../../components/ui/button/Button";
import { useFormik } from "formik";
import * as Yup from "yup";
import api from "../../../../utils/axios";
import Swal from "sweetalert2";
import { SWAL_SETTINGS } from "../../../../utils/Constants";

const validationSchema = Yup.object({
  name: Yup.string().required("Name is required").min(2, "Name too short"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  phone_number: Yup.string()
    .matches(/^[0-9]{10}$/, "Phone number must be 10 digits")
    .required("Phone number is required"),
  profile_image: Yup.mixed().test("fileType", "Only JPEG/PNG images allowed", (value) => {
    if (!value) return true;
    return ["image/jpeg", "image/png", "image/jpg"].includes(value.type);
  }),
});

export default function EditUser() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [preview, setPreview] = useState(null);

  const formik = useFormik({
    initialValues: {
      name: "",
      email: "",
      phone_number: "",
      profile_image: null,
    },
    validationSchema,
    onSubmit: async (values) => {
      setSaving(true);
      try {
        const formData = new FormData();
        formData.append("name", values.name);
        formData.append("email", values.email);
        formData.append("phone_number", values.phone_number);
        if (values.profile_image instanceof File) {
          formData.append("profile_image", values.profile_image);
        }

        const response = await api.put(`/admin/users/${id}`, formData);
        if (response.success) {
          Swal.fire({
            icon: "success",
            text: "User updated successfully!",
            ...SWAL_SETTINGS,
          });
        }
      } catch (err) {
        Swal.fire({
          icon: "error",
          text: err.response?.data?.message || "Failed to update user",
          ...SWAL_SETTINGS,
        });
      } finally {
        setSaving(false);
      }
    },
  });

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const response = await api.get(`/admin/users/${id}`);
        if (response.success && response.data) {
          formik.setValues({
            name: response.data.name || "",
            email: response.data.email || "",
            phone_number: response.data.phone_number || "",
            profile_image: null,
          });
          setPreview(response.data.profile_image || null);
        }
      } catch (err) {
        Swal.fire({ icon: "error", text: "Failed to load user", ...SWAL_SETTINGS });
        navigate("/admin/users/list/1");
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchUser();
  }, [id, navigate]);

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    formik.setFieldValue("profile_image", file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  if (loading) {
    return <div className="text-center py-10">Loading user details...</div>;
  }

  return (
    <>
      <PageMeta title="Edit User | Admin" description="Edit user details" />
      <PageBreadcrumb
        items={[
          { title: "Dashboard", to: "/admin" },
          { title: "Users", to: "/admin/users/list/1" },
          { title: "Edit User" },
        ]}
      />

      <ComponentCard title="Edit User">
        <Form onSubmit={formik.handleSubmit} className="space-y-6">
          {/* Name */}
          <div>
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              name="name"
              placeholder="Enter full name"
              value={formik.values.name}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.name && !!formik.errors.name}
              hint={formik.touched.name && formik.errors.name}
            />
          </div>

          {/* Email */}
          <div>
            <Label htmlFor="email">Email *</Label>
            <Input
              id="email"
              name="email"
              type="email"
              placeholder="Enter email address"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && !!formik.errors.email}
              hint={formik.touched.email && formik.errors.email}
            />
          </div>

          {/* Phone Number */}
          <div>
            <Label htmlFor="phone_number">Phone Number *</Label>
            <Input
              id="phone_number"
              name="phone_number"
              placeholder="Enter 10-digit phone number"
              value={formik.values.phone_number}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.phone_number && !!formik.errors.phone_number}
              hint={formik.touched.phone_number && formik.errors.phone_number}
            />
          </div>

          {/* Profile Image */}
          <div>
            <Label htmlFor="profile_image">Profile Image</Label>
            <Input
              id="profile_image"
              name="profile_image"
              type="file"
              accept="image/*"
              onChange={handleImageChange}
              onBlur={formik.handleBlur}
              error={formik.touched.profile_image && !!formik.errors.profile_image}
              hint={formik.touched.profile_image && formik.errors.profile_image}
            />
            {preview && (
              <div className="mt-4">
                <img
                  src={preview}
                  alt="Preview"
                  className="h-32 w-32 rounded-full object-cover border border-gray-200 dark:border-gray-700"
                />
              </div>
            )}
          </div>

          {/* Submit */}
          <div className="flex justify-end gap-3 pt-4">
            <Button variant="outline" type="button" onClick={() => navigate("/admin/users/list/1")}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Updating..." : "Update User"}
            </Button>
          </div>
        </Form>
      </ComponentCard>
    </>
  );
}