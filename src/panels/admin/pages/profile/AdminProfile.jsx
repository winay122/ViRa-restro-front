// src/panels/admin/pages/AdminProfile.jsx
import PageBreadcrumb from "../../../../components/common/PageBreadcrumb";
import PageMeta from "../../../../components/common/PageMeta";
import { useModal } from "../../../../hooks/useModal";
import { Modal } from "../../../../components/ui/modal";
import Input from "../../../../components/form/input/Input";
import Label from "../../../../components/form/Label";
import FileInput from "../../../../components/form/input/FileInput";
import Swal from "sweetalert2";
import { SWAL_SETTINGS } from "../../../../utils/Constants";
import { useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { EyeCloseIcon, EyeIcon } from "../../../../icons";
import { useAuth } from "../../../../contexts/AuthContext";
import Button from "../../../../components/ui/button/Button";
import { updatePassword, updateProfile } from "../../services/profileService";
import { IMAGE_TYPES } from "../../../../utils/Constants";

export default function AdminProfile() {
  const { adminUser, updateUser } = useAuth();
  const { isOpen: isEditOpen, openModal: openEditModal, closeModal: closeEditModal } = useModal();
  const { isOpen: isPasswordOpen, openModal: openPasswordModal, closeModal: closePasswordModal } = useModal();
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showOldPassword, setShowOldPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const editSchema = Yup.object({
    name: Yup.string()
      .min(2, "Name must be at least 2 characters")
      .max(50, "Name must be at most 50 characters")
      .required("Name is required"),
    profile_image: Yup.mixed().nullable().test("fileType", "Only JPEG/PNG images allowed", (value) => {
      if (!value) return true; // optional field
      return value && IMAGE_TYPES.includes(value.type);
    }),
  });

  console.log("adminUser----->", adminUser);
  const editFormik = useFormik({
    initialValues: {
      name: adminUser?.name || "",
      profile_image: null,
    },
    enableReinitialize: true,
    validationSchema: editSchema,
    onSubmit: async (values) => {
      setLoading(true);
      try {
        const formData = new FormData();
        formData.append("name", values.name);
        if (values.profile_image instanceof File) {
          formData.append("profile_image", values.profile_image);
        }

        const response = await updateProfile(formData);
        if (response.success) {
          updateUser(response.data);
          Swal.fire({
            icon: "success",
            text: "Profile updated successfully!",
            ...SWAL_SETTINGS,
          });
          closeEditModal();
        }
      } catch (err) {
        Swal.fire({
          icon: "error",
          text: err.response?.data?.message || "Update failed",
          ...SWAL_SETTINGS,
        });
      } finally {
        setLoading(false);
      }
    },
  });

  const passwordFormik = useFormik({
    initialValues: {
      oldPassword: "",
      newPassword: "",
      confirmPassword: "",
    },
    validationSchema: Yup.object({
      oldPassword: Yup.string().required("Old password is required"),
      newPassword: Yup.string()
        .min(8, "New password must be at least 8 characters")
        .matches(/[a-z]/, "Must contain lowercase")
        .matches(/[A-Z]/, "Must contain uppercase")
        .matches(/[0-9]/, "Must contain number")
        .matches(/[!@#$%^&*]/, "Must contain special char")
        .required("New password required"),
      confirmPassword: Yup.string()
        .oneOf([Yup.ref("newPassword")], "Passwords must match")
        .required("Confirm password required"),
    }),
    onSubmit: async (values) => {
      setLoading(true);
      try {
        const response = await updatePassword({
          currentPassword: values.oldPassword,
          newPassword: values.newPassword,
          confirmNewPassword: values.confirmPassword,
        });
        console.log("response----->", response);

        if (response.success) {
          Swal.fire({
            icon: "success",
            text: "Password changed successfully!",
            ...SWAL_SETTINGS,
          });
          closePasswordModal();
          passwordFormik.resetForm();
        } else {
          Swal.fire({
            icon: "error",
            text: response?.message || "Password change failed",
            ...SWAL_SETTINGS,
          });
        }
      } catch (err) {
        Swal.fire({
          icon: "error",
          text: err.response?.data?.message || "Password change failed",
          ...SWAL_SETTINGS,
        });
      } finally {
        console.log("finally----->");
        setLoading(false);
      }
    },
  });

  if (!adminUser) {
    return (
      <div className="flex items-center justify-center py-20">
        <p className="text-gray-500 dark:text-gray-400">Loading profile...</p>
      </div>
    );
  }

  console.log("editFormik----->", editFormik.values);
  return (
    <>
      <PageMeta title="Admin Profile | Restaurant Management" description="Admin profile settings" />
      <PageBreadcrumb pageTitle="Profile" />

      {/* Main Container */}
      <div className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-dark lg:p-8">
        <h3 className="mb-6 text-xl font-semibold text-gray-800 dark:text-white/90 lg:mb-8">
          Admin Profile
        </h3>

        {/* Basic Details Card */}
        <div className="mb-8 rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-800/50">
          <div className="flex flex-col gap-6 xl:flex-row xl:items-center xl:justify-between">
            {/* Profile Info */}
            <div className="flex flex-col items-center gap-6 xl:flex-row xl:items-center">
              <div className="relative">
                <div className="h-24 w-24 overflow-hidden rounded-full border-4 border-gray-200 dark:border-gray-700">
                  <img
                    src={adminUser.profile_image || "/images/default/default-user.svg"}
                    alt="Admin"
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>

              <div className="text-center xl:text-left">
                <h4 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
                  {adminUser.name}
                </h4>
                <div className="flex flex-col items-center gap-2 text-sm text-gray-600 dark:text-gray-400 xl:flex-row xl:gap-6">
                  <span className="font-medium">{adminUser.role.toUpperCase()}</span>
                  <span className="hidden h-1 w-1 rounded-full bg-gray-400 dark:bg-gray-600 xl:inline-block"></span>
                  <span>{adminUser.email}</span>
                  <span className="hidden h-1 w-1 rounded-full bg-gray-400 dark:bg-gray-600 xl:inline-block"></span>
                  <span>{adminUser.phone_number}</span>
                </div>
              </div>
            </div>

            {/* Edit Button */}
            <button
              onClick={openEditModal}
              className="flex w-full items-center justify-center gap-3 rounded-full border border-gray-300 bg-white px-6 py-3 text-sm font-medium text-gray-700 shadow-sm transition-all hover:bg-gray-50 hover:shadow-md dark:border-gray-700 dark:bg-gray-800 dark:text-gray-300 dark:hover:bg-gray-700/50 xl:w-auto"
            >
              <svg className="h-5 w-5 fill-current" viewBox="0 0 18 18" fill="none">
                <path
                  fillRule="evenodd"
                  clipRule="evenodd"
                  d="M15.0911 2.78206C14.2125 1.90338 12.7878 1.90338 11.9092 2.78206L4.57524 10.116C4.26682 10.4244 4.0547 10.8158 3.96468 11.2426L3.31231 14.3352C3.25997 14.5833 3.33653 14.841 3.51583 15.0203C3.69512 15.1996 3.95286 15.2761 4.20096 15.2238L7.29355 14.5714C7.72031 14.4814 8.11172 14.2693 8.42013 13.9609L15.7541 6.62695C16.6327 5.74827 16.6327 4.32365 15.7541 3.44497L15.0911 2.78206ZM12.9698 3.84272C13.2627 3.54982 13.7376 3.54982 14.0305 3.84272L14.6934 4.50563C14.9863 4.79852 14.9863 5.2734 14.6934 5.56629L14.044 6.21573L12.3204 4.49215L12.9698 3.84272ZM11.2597 5.55281L5.6359 11.1766C5.53309 11.2794 5.46238 11.4099 5.43238 11.5522L5.01758 13.5185L6.98394 13.1037C7.1262 13.0737 7.25666 13.003 7.35947 12.9002L12.9833 7.27639L11.2597 5.55281Z"
                  fill="currentColor"
                />
              </svg>
              Edit Profile
            </button>
          </div>
        </div>

        {/* Security Card */}
        <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-800/50">
          <h4 className="mb-5 text-lg font-semibold text-gray-800 dark:text-white/90">
            Security
          </h4>
          <Button onClick={openPasswordModal} variant="outline" size="md">
            Change Password
          </Button>
        </div>
      </div>

      {/* Edit Profile Modal */}
      <Modal isOpen={isEditOpen} onClose={closeEditModal} className="max-w-lg">
        <div className="rounded-3xl bg-white p-6 dark:bg-gray-dark lg:p-8">
          <h4 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-white">
            Edit Profile
          </h4>

          <form onSubmit={editFormik.handleSubmit} className="space-y-6">
            <div>
              <Label>Name</Label>
              <Input
                type="text"
                name="name"
                placeholder="Enter your name"
                value={editFormik.values.name}
                onChange={editFormik.handleChange}
                onBlur={editFormik.handleBlur}
                error={editFormik.touched.name && !!editFormik.errors.name}
                hint={editFormik.touched.name && editFormik.errors.name}
              />
            </div>

            <div>
              <Label>Profile Image</Label>
              <FileInput
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.currentTarget.files?.[0];
                  if (file) editFormik.setFieldValue("profile_image", file);
                }}
              />
              {editFormik.errors.profile_image && editFormik.touched.profile_image && (
                <p className="mt-1 text-sm text-red-500 dark:text-red-400">
                  {editFormik.errors.profile_image}
                </p>
              )}
              {adminUser.profile_image && (
                <div className="mt-4">
                  <p className="mb-2 text-sm text-gray-600 dark:text-gray-400">Current Image:</p>
                  <img
                    src={adminUser.profile_image}
                    alt="Current"
                    className="h-32 w-32 rounded-full border-4 border-gray-200 object-cover dark:border-gray-700"
                  />
                </div>
              )}
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={closeEditModal}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : "Save Changes"}
              </Button>
            </div>
          </form>
        </div>
      </Modal>

      {/* Change Password Modal */}
      <Modal isOpen={isPasswordOpen} onClose={closePasswordModal} className="max-w-lg">
        <div className="rounded-3xl bg-white p-6 dark:bg-gray-dark lg:p-8">
          <h4 className="mb-6 text-2xl font-semibold text-gray-900 dark:text-white">
            Change Password
          </h4>

          <form onSubmit={passwordFormik.handleSubmit} className="space-y-6">
            <div>
              <Label>Old Password</Label>
              <div className="relative">
                <Input
                  type={showOldPassword ? "text" : "password"} // Reuse same state or add new one
                  name="oldPassword"
                  placeholder="Enter current password"
                  value={passwordFormik.values.oldPassword}
                  onChange={passwordFormik.handleChange}
                  onBlur={passwordFormik.handleBlur}
                  error={passwordFormik.touched.oldPassword && !!passwordFormik.errors.oldPassword}
                  hint={passwordFormik.touched.oldPassword && passwordFormik.errors.oldPassword}
                />
                <button
                  type="button"
                  onClick={() => setShowOldPassword(!showOldPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700"
                >
                  {showOldPassword ? <EyeIcon className="h-5 w-5" /> : <EyeCloseIcon className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div>
              <Label>New Password</Label>
              <div className="relative">
                <Input
                  type={showPassword ? "text" : "password"}
                  name="newPassword"
                  placeholder="Enter new password"
                  value={passwordFormik.values.newPassword}
                  onChange={passwordFormik.handleChange}
                  onBlur={passwordFormik.handleBlur}
                  error={passwordFormik.touched.newPassword && !!passwordFormik.errors.newPassword}
                  hint={passwordFormik.touched.newPassword && passwordFormik.errors.newPassword}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  {showPassword ? <EyeIcon className="h-5 w-5" /> : <EyeCloseIcon className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div>
              <Label>Confirm New Password</Label>
              <div className="relative">
                <Input
                  type={showConfirm ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Confirm new password"
                  value={passwordFormik.values.confirmPassword}
                  onChange={passwordFormik.handleChange}
                  onBlur={passwordFormik.handleBlur}
                  error={passwordFormik.touched.confirmPassword && !!passwordFormik.errors.confirmPassword}
                  hint={passwordFormik.touched.confirmPassword && passwordFormik.errors.confirmPassword}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirm(!showConfirm)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
                >
                  {showConfirm ? <EyeIcon className="h-5 w-5" /> : <EyeCloseIcon className="h-5 w-5" />}
                </button>
              </div>
            </div>

            <div className="flex justify-end gap-3 pt-4">
              <Button type="button" variant="outline" onClick={closePasswordModal}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Changing..." : "Change Password"}
              </Button>
            </div>
          </form>
        </div>
      </Modal>
    </>
  );
}