// src/panels/web/pages/ForgotPassword.jsx
import { useParams } from "react-router-dom";
import { useState } from "react";
import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthLayout";
import ForgotPasswordForm from "./ForgotPasswordForm";
import VerifyOTPForm from "./VerifyOTPForm";
import ResetPasswordForm from "./ResetPasswordForm";

export default function ForgotPassword() {
  const { role } = useParams();
  const validRole = role || null;

  const [step, setStep] = useState(1); // 1: email, 2: otp, 3: reset
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");

  const handleEmailNext = (emailValue) => {
    setEmail(emailValue);
    setStep(2);
  };

  // const handleOTPNext = (otpValue) => {
  //   setStep(3);
  //   setOtp(otpValue);
  // };

  return (
    <>
      <PageMeta title="Forgot Password | Restaurant Management" description="Recover your account" />
      <AuthLayout>
        {step === 1 && <ForgotPasswordForm onNext={handleEmailNext} currentRole={validRole} />}
        {/* {step === 2 && <VerifyOTPForm email={email} onNext={handleOTPNext} currentRole={validRole} />} */}
        {step === 2 && <ResetPasswordForm email={email} currentRole={validRole} />}
      </AuthLayout>
    </>
  );
}