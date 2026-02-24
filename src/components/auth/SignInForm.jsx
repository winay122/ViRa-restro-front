// src/components/auth/SignInForm.jsx
import { useState } from "react";
import { Link } from "react-router-dom";
import { useFormik } from "formik";
import * as Yup from "yup";
import { EyeCloseIcon, EyeIcon } from "../../icons"; // Adjust path if needed
import Input from "../form/input/Input"; // Your custom Input component
import Checkbox from "../form/input/Checkbox"; // Your custom Checkbox
import Button from "../ui/button/Button"; // Your Button component
import api from "../../utils/axios";
import { login } from "../../commonServices/authService";
import Swal from "sweetalert2";
import { SWAL_SETTINGS } from "../../utils/Constants";

const validationSchema = Yup.object({
    email: Yup.string()
        .email("Invalid email address")
        .required("Email is required"),
    password: Yup.string()
        .min(6, "Password must be at least 6 characters")
        .required("Password is required"),
});

export default function SignInForm({ onLoginSuccess, currentRole }) {
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const formik = useFormik({
        initialValues: {
            email: "",
            password: "",
            remember: false,
        },
        validationSchema,
        onSubmit: async (values, { setFieldError }) => {
            setLoading(true);
            try {
                const response = await login({
                    email: values.email.trim(),
                    password: values.password,
                }, currentRole);

                if (response.status === 'success' && response.data) {
                    // Flatten user data and normalize role
                    const { token, user } = response.data;
                    const normalizedRole = user?.role ? user.role.toLowerCase() : currentRole;

                    // Add expiry based on "Remember me"
                    const userDataWithExpiry = {
                        token,
                        ...user,
                        role: normalizedRole, // Ensure role is top-level and lowercase
                        loginTime: Date.now(),
                        expiresAt: values.remember
                            ? Date.now() + 30 * 24 * 60 * 60 * 1000 // 30 days
                            //   : Date.now() + 1 * 60 * 60 * 1000, // 1 hour (session)
                            : Date.now() + 1 * 60 * 1000, // 1 minute (session)
                    };
                    onLoginSuccess(userDataWithExpiry);
                } else {
                    //   setFieldError("email", response.message || "Invalid email or password");
                    Swal.fire({
                        title: "Error",
                        text: response.message || "Invalid email or password",
                        icon: "error",
                        ...SWAL_SETTINGS,
                    });
                }
            } catch (err) {
                const msg = err.response?.data?.message || "Invalid email or password";
                // setFieldError("email", msg);
                Swal.fire({
                    title: "Error",
                    text: msg,
                    icon: "error",
                    ...SWAL_SETTINGS,
                });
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
            {/* Back to Home Link */}
            <div className="w-full max-w-md pt-10 mx-auto">
                <Link to={`/${currentRole}`} className="inline-flex items-center text-sm text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300">
                    <svg className="w-5 h-5 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                    </svg>
                    Back to home {roleTitle}
                </Link>
            </div>

            {/* Main Form Area */}
            <div className="flex flex-col justify-center flex-1 w-full max-w-md mx-auto">
                <div>
                    {/* Title & Subtitle */}
                    <div className="mb-5 sm:mb-8">
                        <h1 className="mb-2 font-semibold text-gray-800 text-title-sm dark:text-white/90 sm:text-title-md">Welcome to Restaurant Management</h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400">Sign in to your {roleTitle} account</p>
                    </div>

                    {/* Social Login Buttons (Optional for Taxi App) */}
                    {/* <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 sm:gap-5 mb-5">
                      <button
                          type="button"
                          className="inline-flex items-center justify-center gap-3 py-3 text-sm font-normal text-gray-700 bg-gray-100 rounded-lg px-7 hover:bg-gray-200 dark:bg-white/5 dark:text-white/90 dark:hover:bg-white/10"
                      >
                          <svg width="20" height="20" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
                              //Google Icon SVG
                              <path
                                  d="M18.7511 10.1944C18.7511 9.47495 18.6915 8.94995 18.5626 8.40552H10.1797V11.6527H15.1003C15.0011 12.4597 14.4654 13.675 13.2749 14.4916L13.2582 14.6003L15.9087 16.6126L16.0924 16.6305C17.7788 15.1041 18.7511 12.8583 18.7511 10.1944Z"
                                  fill="#4285F4"
                              />
                              <path
                                  d="M10.1788 18.75C12.5895 18.75 14.6133 17.9722 16.0915 16.6305L13.274 14.4916C12.5201 15.0068 11.5081 15.3666 10.1788 15.3666C7.81773 15.3666 5.81379 13.8402 5.09944 11.7305L4.99473 11.7392L2.23868 13.8295L2.20264 13.9277C3.67087 16.786 6.68674 18.75 10.1788 18.75Z"
                                  fill="#34A853"
                              />
                              <path
                                  d="M5.10014 11.7305C4.91165 11.186 4.80257 10.6027 4.80257 9.99992C4.80257 9.3971 4.91165 8.81379 5.09022 8.26935L5.08523 8.1534L2.29464 6.02954L2.20333 6.0721C1.5982 7.25823 1.25098 8.5902 1.25098 9.99992C1.25098 11.4096 1.5982 12.7415 2.20333 13.9277L5.10014 11.7305Z"
                                  fill="#FBBC05"
                              />
                              <path
                                  d="M10.1789 4.63331C11.8554 4.63331 12.9864 5.34303 13.6312 5.93612L16.1511 3.525C14.6035 2.11528 12.5895 1.25 10.1789 1.25C6.68676 1.25 3.67088 3.21387 2.20264 6.07218L5.08953 8.26943C5.81381 6.15972 7.81776 4.63331 10.1789 4.63331Z"
                                  fill="#EB4335"
                              />
                          </svg>
                          Continue with Google
                      </button>

                      <button
                          type="button"
                          className="inline-flex items-center justify-center gap-3 py-3 text-sm font-normal text-gray-700 bg-gray-100 rounded-lg px-7 hover:bg-gray-200 dark:bg-white/5 dark:text-white/90 dark:hover:bg-white/10"
                      >
                          <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor">
                              // Apple Icon
                              <path d="M19.875 10.125C19.875 9.225 20.025 8.325 20.325 7.5C19.575 6.3 18.45 5.55 17.175 5.4C16.275 5.25 15.225 5.85 14.625 6.3C14.025 6.75 13.125 7.5 12 7.5C10.875 7.5 9.975 6.75 9.375 6.3C8.775 5.85 7.725 5.25 6.825 5.4C5.55 5.55 4.425 6.3 3.675 7.5C2.925 8.7 2.775 10.05 2.775 11.4C2.775 13.35 3.225 15.3 4.125 17.25C4.875 18.9 5.625 20.55 6.825 20.7C7.725 20.85 8.625 20.25 9.375 19.8C10.125 19.35 11.025 18.6 12 18.6C12.975 18.6 13.875 19.35 14.625 19.8C15.375 20.25 16.275 20.85 17.175 20.7C18.375 20.55 19.125 18.9 19.875 17.25C20.625 15.6 21.075 13.95 21.075 12.3C21.075 11.7 21.075 11.1 21 10.5C20.7 10.35 20.325 10.2 19.875 10.125Z" />
                              <path d="M15.75 4.5C15.75 3.9 15.6 3.3 15.3 2.7C14.7 1.8 13.8 1.2 12.75 1.2C12.6 1.8 12.45 2.4 12.45 3C12.45 3.6 12.6 4.2 12.9 4.8C13.35 5.7 14.25 6.3 15.3 6.3C15.45 5.7 15.6 5.1 15.75 4.5Z" />
                          </svg>
                          Continue with Apple
                      </button>
                  </div> */}

                    {/* Divider */}
                    {/* <div className="relative py-3 sm:py-5">
                      <div className="absolute inset-0 flex items-center">
                          <div className="w-full border-t border-gray-200 dark:border-gray-800" />
                      </div>
                      <div className="relative flex justify-center text-sm">
                          <span className="px-5 py-2 text-gray-400 bg-white dark:bg-gray-900">Or</span>
                      </div>
                  </div> */}

                    {/* Email/Password Form */}
                    <form onSubmit={formik.handleSubmit} className="space-y-6">
                        {/* Email Field */}
                        <div>
                            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                Email <span className="text-red-500">*</span>
                            </label>
                            <Input
                                type="email"
                                name="email"
                                placeholder="Enter your email"
                                value={formik.values.email}
                                onChange={formik.handleChange}
                                onBlur={formik.handleBlur}
                                error={formik.touched.email && !!formik.errors.email}
                                hint={formik.touched.email && formik.errors.email}
                            />
                        </div>

                        {/* Password Field */}
                        <div>
                            <label className="block mb-2 text-sm font-medium text-gray-700 dark:text-gray-300">
                                Password <span className="text-red-500">*</span>
                            </label>
                            <div className="relative">
                                <Input
                                    type={showPassword ? "text" : "password"}
                                    name="password"
                                    placeholder="Enter your password"
                                    value={formik.values.password}
                                    onChange={formik.handleChange}
                                    onBlur={formik.handleBlur}
                                    error={formik.touched.password && !!formik.errors.password}
                                    hint={formik.touched.password && formik.errors.password}
                                />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 flex items-center pr-4">
                                    {showPassword ? <EyeIcon className="w-5 h-5 text-gray-700 fill-current stroke-current" /> : <EyeCloseIcon className="w-5 h-5 text-gray-700 fill-current stroke-current" />}
                                </button>
                            </div>
                        </div>

                        {/* Remember Me + Forgot Password */}
                        <div className="flex items-center justify-between">
                            <Checkbox label="Keep me logged in" checked={formik.values.remember} onChange={(checked) => formik.setFieldValue("remember", checked)} />
                            <Link to={`/${currentRole}/forgot-password`} className="text-sm text-brand-500 hover:text-brand-600 dark:text-brand-400">
                                Forgot password?
                            </Link>
                        </div>

                        {/* Submit Button */}
                        <Button type="submit" className="w-full" size="sm" disabled={loading || formik.isSubmitting}>
                            {loading ? "Signing in..." : "Sign In"}
                        </Button>
                    </form>

                    {/* Sign Up Link */}
                    {currentRole === "user" || currentRole === "driver" || currentRole === "rider" ? (
                        <div className="mt-6 text-center">
                            <p className="text-sm text-gray-600 dark:text-gray-400">
                                New to Restaurant Management?{" "}
                                <Link to={`/${currentRole}/signup`} className="font-medium text-brand-500 hover:text-brand-600">
                                    Create an account
                                </Link>
                            </p>
                        </div>
                    ) : null}
                </div>
            </div>
        </div>
    );
}