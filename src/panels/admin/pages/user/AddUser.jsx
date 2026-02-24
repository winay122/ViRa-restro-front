import { useState } from "react";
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
import { IMAGE_SIZE_LIMIT, IMAGE_TYPES, SWAL_SETTINGS } from "../../../../utils/Constants";
import FileInput from "../../../../components/form/input/FileInput";

const validationSchema = Yup.object({
  name: Yup.string().required("Name is required").min(2, "Name too short"),
  email: Yup.string().email("Invalid email").required("Email is required"),
  phone_number: Yup.string()
    .matches(/^[0-9]{10}$/, "Phone number must be 10 digits")
    .required("Phone number is required"),
  profile_image: Yup.mixed()
  .nullable()
  .test("fileSize", `File too large (max ${IMAGE_SIZE_LIMIT / 1024 / 1024}MB)`, (value) => !value || value.size <= IMAGE_SIZE_LIMIT) // 5MB
  .test("fileType", `Only ${IMAGE_TYPES.join(", ")} allowed`, (value) =>
    !value || IMAGE_TYPES.includes(value.type)
  ),
});

export default function AddUser() {
  const [loading, setLoading] = useState(false);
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
      setLoading(true);
      try {
        const formData = new FormData();
        formData.append("name", values.name);
        formData.append("email", values.email);
        formData.append("phone_number", values.phone_number);
        if (values.profile_image) {
          formData.append("profile_image", values.profile_image);
        }

        const response = await api.post("/admin/users", formData);
        if (response.success) {
          Swal.fire({
            icon: "success",
            text: "User created successfully!",
            ...SWAL_SETTINGS,
          });
          formik.resetForm();
          setPreview(null);
        }
      } catch (err) {
        Swal.fire({
          icon: "error",
          text: err.response?.data?.message || "Failed to create user",
          ...SWAL_SETTINGS,
        });
      } finally {
        setLoading(false);
      }
    },
  });

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    formik.setFieldValue("profile_image", file);
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => setPreview(reader.result);
      reader.readAsDataURL(file);
    } else {
      setPreview(null);
    }
  };
console.log("formik values --->", formik.values);
console.log("formik errors --->", formik.errors);
  return (
      <>
          <PageMeta title="Add User | Admin" description="Create a new user" />
          <PageBreadcrumb items={[{ title: "Dashboard", to: "/admin" }, { title: "Users", to: "/admin/users/list/1" }, { title: "Add New" }]} />

          <ComponentCard title="Add New User">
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

                      {/* File Input - keep it minimal */}
                      <FileInput
                          id="profile_image"
                          name="profile_image"
                          accept="image/*"
                          onChange={handleImageChange}
                          onBlur={formik.handleBlur}
                          className={formik.touched.profile_image && formik.errors.profile_image ? "border-error-500 focus:border-error-300" : ""}
                          error={formik.touched.profile_image && !!formik.errors.profile_image}
                          hint={formik.touched.profile_image && formik.errors.profile_image}
                      />

                      {/* Preview */}
                      {preview && (
                          <div className="mt-4">
                              <img src={preview} alt="Preview" className="h-32 w-32 rounded-full object-cover border-2 border-gray-200 dark:border-gray-700" />
                          </div>
                      )}
                  </div>

                  {/* Submit */}
                  <div className="flex justify-end gap-3 pt-4">
                      <Button variant="outline" type="button" onClick={() => window.history.back()}>
                          Cancel
                      </Button>
                      <Button type="submit" disabled={loading}>
                          {loading ? "Creating..." : "Create User"}
                      </Button>
                  </div>
              </Form>
          </ComponentCard>
      </>
  );
}