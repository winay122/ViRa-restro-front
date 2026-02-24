import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import Input from "../form/input/Input";
import Button from "../ui/button/Button";
import { EyeCloseIcon, EyeIcon } from "../../icons";
import api from "../../utils/axios";
import { resetPassword } from "../../commonServices/authService";
import Swal from "sweetalert2";
import { SWAL_SETTINGS } from "../../utils/Constants";

const validationSchema = Yup.object({
  otp: Yup.string()
    .length(4, "OTP must be 4 digits")
    .matches(/^\d+$/, "OTP must contain only numbers")
    .required("OTP is required"),
  password: Yup.string()
    .min(8, "Password must be at least 8 characters")
    .matches(/[a-zA-Z]/, "Password must contain at least one letter")
    .matches(/[0-9]/, "Password must contain at least one number")
    .matches(/[!@#$%^&*(),.?":{}|<>]/, "Password must contain at least one special character")
    .required("Password is required"),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref("password")], "Passwords must match")
    .required("Confirm password is required"),
});

export default function ResetPasswordForm({ email, currentRole }) {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const formik = useFormik({
    initialValues: { password: "", confirmPassword: "", otp: "" },
    validationSchema,
    onSubmit: async (values, { setFieldError }) => {
      setLoading(true);
      try {
        const response = await resetPassword({ email, password: values.password, confirmPassword: values.confirmPassword, otp: values.otp }, currentRole);
        if (response.success) {
          Swal.fire({
            icon: "success",
            title: "Success",
            text: "Password reset successfully!",
            ...SWAL_SETTINGS,
          });
          navigate(currentRole ? `/${currentRole}/login` : "/login");
        } else {
          Swal.fire({
            icon: "error",
            title: "Error",
            text: response.message || "Failed to reset password",
            ...SWAL_SETTINGS,
          });
        }
      } catch (err) {
        // setFieldError("password", err.response?.data?.message || "Reset failed");
        Swal.fire({
          icon: "error",
          title: "Error",
          text: err.response?.data?.message || "Reset failed",
          ...SWAL_SETTINGS,
        });
      } finally {
        setLoading(false);
      }
    },
  });

  return (
    <div className="flex flex-col flex-1">
      <div className="w-full max-w-md pt-10 mx-auto">
        <Link to="/" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700">
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to home
        </Link>
      </div>

      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white">
            Set New Password
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Your new password must be strong and different from previous ones
          </p>
        </div>

        <form onSubmit={formik.handleSubmit} className="space-y-6">

          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              OTP Code <span className="text-red-500">*</span>
            </label>
            <Input
              type="text"
              name="otp"
              placeholder="1234"
              maxLength={4}
              value={formik.values.otp}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.otp && !!formik.errors.otp}
              hint={formik.touched.otp && formik.errors.otp}
            />
          </div>

          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              New Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Input
                type={showPassword ? "text" : "password"}
                name="password"
                placeholder="Enter new password"
                value={formik.values.password}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.password && !!formik.errors.password}
                hint={formik.touched.password && formik.errors.password}    
              />
              <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 pr-4 flex items-center">
                {showPassword ? <EyeIcon className="w-5 h-5 text-gray-500 fill-current stroke-current" /> : <EyeCloseIcon className="w-5 h-5 text-gray-500 fill-current stroke-current" />}
              </button>
            </div>
          </div>

          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              Confirm Password <span className="text-red-500">*</span>
            </label>
            <div className="relative">
              <Input
                type={showConfirm ? "text" : "password"}
                name="confirmPassword"
                placeholder="Confirm new password"
                value={formik.values.confirmPassword}
                onChange={formik.handleChange}
                onBlur={formik.handleBlur}
                error={formik.touched.confirmPassword && !!formik.errors.confirmPassword}
                hint={formik.touched.confirmPassword && formik.errors.confirmPassword}
              />
              <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute inset-y-0 right-0 pr-4 flex items-center">
                {showConfirm ? <EyeIcon className="w-5 h-5 text-gray-500 fill-current stroke-current" /> : <EyeCloseIcon className="w-5 h-5 text-gray-500 fill-current stroke-current" />}
              </button>
            </div>
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Resetting..." : "Reset Password"}
          </Button>
          <div className="mt-0 text-center">
          <Link
            to={currentRole ? `/${currentRole}/login` : "/login"}
            className="text-sm text-brand-500 hover:text-brand-600"
          >
            Back to Sign In
          </Link>
        </div>
        </form>
      </div>
    </div>
  );
}