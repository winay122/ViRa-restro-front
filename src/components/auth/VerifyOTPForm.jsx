import { useState } from "react";
import { Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import Input from "../form/input/Input";
import Button from "../ui/button/Button";
import api from "../../utils/axios";

const validationSchema = Yup.object({
  otp: Yup.string()
    .length(4, "OTP must be 4 digits")
    .required("OTP is required"),
});

export default function VerifyOTPForm({ email, onNext, currentRole }) {
  const [loading, setLoading] = useState(false);

  const formik = useFormik({
    initialValues: { otp: "" },
    validationSchema,
    onSubmit: async (values, { setFieldError }) => {
      setLoading(true);
      try {
        return onNext(values.otp);
        const endpoint = currentRole ? `/${currentRole}/verify-otp` : "/verify-otp";
        const response = await api.post(endpoint, { email, otp: values.otp });

        if (response.success) {
          onNext(values.otp);
        } else {
          setFieldError("otp", response.message || "Invalid OTP");
        }
      } catch (err) {
        setFieldError("otp", err.response?.data?.message || "Verification failed");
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
            Verify OTP
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">
            Enter the 4-digit code sent to <strong>{email}</strong>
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

          <Button type="submit" className="w-full" disabled={loading}>
            {loading ? "Verifying..." : "Verify OTP"}
          </Button>
        </form>

        <div className="mt-4 text-center">
          <button type="button" className="text-sm text-brand-500 hover:text-brand-600">
            Resend OTP
          </button>
        </div>
        <div className="mt-2 text-center">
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