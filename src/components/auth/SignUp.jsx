SignUpForm.jsx// src/panels/web/pages/SignUp.jsx
import { useParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthLayout";
import SignUpForm from "../../components/auth/SignUpForm";
import { setLocalKey } from "../../utils/commonfunction";

const roleDashboards = {
  admin: "/admin",
  super_admin: "/admin",
  user: "/user/dashboard",
  driver: "/driver/dashboard",
  rider: "/rider/dashboard",
};

export default function SignUp() {
  const { role } = useParams(); // e.g., "driver" from /driver/signup
  const navigate = useNavigate();

  const validRole = role && roleDashboards[role] ? role : null;

  useEffect(() => {
    if (validRole) {
      setLocalKey("intended_role", validRole);
    }
  }, [validRole]);

  const handleSignupSuccess = (userData) => {
    setLocalKey(role, JSON.stringify(userData));

    let redirectTo = "/";

    const returnUrl = localStorage.getItem("return_url");
    if (returnUrl) {
      localStorage.removeItem("return_url");
      redirectTo = returnUrl;
    } else if (validRole && roleDashboards[validRole]) {
      redirectTo = roleDashboards[validRole];
    } else if (userData.role && roleDashboards[userData.role]) {
      redirectTo = roleDashboards[userData.role];
    }

    navigate(redirectTo, { replace: true });
  };

  return (
    <>
      <PageMeta title="Restaurant Management | Sign Up" description="Create your Restaurant Management account" />
      <AuthLayout>
        <SignUpForm onSignupSuccess={handleSignupSuccess} currentRole={validRole} />
      </AuthLayout>
    </>
  );
}