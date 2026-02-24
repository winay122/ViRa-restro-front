import { useState } from "react";
import { Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import Input from "../form/input/Input";
import Button from "../ui/button/Button";
import api from "../../utils/axios";
import { forgetPassword } from "../../commonServices/authService";

const validationSchema = Yup.object({
  email: Yup.string()
    .email("Invalid email address")
    .required("Email is required"),
});

export default function ForgotPasswordForm({ onNext, currentRole }) {
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: { email: "" },
    validationSchema,
    onSubmit: async (values, { setFieldError }) => {
      setLoading(true);
      try {
        const response = await forgetPassword({ email: values.email.trim() }, currentRole);
        // return onNext(values.email.trim());
        if (response.success) {
          onNext(values.email.trim()); // Pass email to next step
        } else {
          setFieldError("email", response.message || "Email not found");
        }
      } catch (err) {
        setFieldError("email", err.response?.data?.message || "Failed to send OTP");
      } finally {
        setLoading(false);
      }
    },
  });

  const roleTitle = currentRole
    ? currentRole.charAt(0).toUpperCase() + currentRole.slice(1)
    : "Account";

  return (
    <div className="flex flex-col flex-1">
      <div className="w-full max-w-md pt-10 mx-auto">
        <Link to="/" className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400">
          <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
          </svg>
          Back to home
        </Link>
      </div>

      <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
        <div className="text-center mb-8">
          <h1 className="mb-2 text-2xl font-semibold text-gray-800 dark:text-white">
            Forgot Password?
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Enter your email to reset your {roleTitle} account password
          </p>
        </div>

        <form onSubmit={formik.handleSubmit} className="space-y-6">
          <div>
            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
              Email <span className="text-red-500">*</span>
            </label>
            <Input
              type="email"
              name="email"
              placeholder="your@email.com"
              value={formik.values.email}
              onChange={formik.handleChange}
              onBlur={formik.handleBlur}
              error={formik.touched.email && !!formik.errors.email}
              hint={formik.touched.email && formik.errors.email}
            />
          </div>

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Sending OTP..." : "Send OTP"}
          </Button>
        </form>

        <div className="mt-6 text-center">
          <Link
            to={currentRole ? `/${currentRole}/login` : "/login"}
            className="text-sm text-brand-500 hover:text-brand-600"
          >
            Back to Sign In
          </Link>
        </div>
      </div>
    </div>
  );
}