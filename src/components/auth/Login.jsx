// src/panels/web/pages/Login.jsx
import { useParams, useNavigate } from "react-router-dom";
import { useEffect } from "react";
import PageMeta from "../../components/common/PageMeta";
import AuthLayout from "./AuthLayout";
import SignInForm from "../../components/auth/SignInForm";
import { getLocalKey, setLocalKey, getSessionKey, setSessionKey } from "../../utils/commonfunction";
import { useAuth } from "../../contexts/AuthContext";

const roleDashboards = {
  admin: "/admin",
  restaurant: "/restaurant",
};

export default function Login({ role: propRole }) {
  const { role: paramRole } = useParams();
  const role = propRole || paramRole;
  const navigate = useNavigate();
  const { login } = useAuth();

  const validRole = role && roleDashboards[role] ? role : null;

  // Save intended role for redirect after login
  useEffect(() => {
    if (validRole) {
      setLocalKey("intended_role", validRole);
    }
  }, [validRole]);

  const handleLoginSuccess = (userData) => {
    // Save user to localStorage (your existing pattern)
    // setLocalKey(role, JSON.stringify(userData));
    login(userData, role);

    let redirectTo = "/";

    // 1. Priority: Saved return URL (from PrivateRoute)
    const returnUrl = getSessionKey("return_url");
    if (returnUrl) {
      setLocalKey("return_url", "");
      redirectTo = returnUrl;
    }
    // 2. Priority: Role from URL (e.g. /admin/login)
    else if (validRole && roleDashboards[validRole]) {
      redirectTo = roleDashboards[validRole];
    }
    // 3. Priority: Role from API response
    else if (userData.role && roleDashboards[userData.role]) {
      redirectTo = roleDashboards[userData.role];
    }

    console.log("[LoginDebug] Redirecting to:", redirectTo);
    navigate(redirectTo, { replace: true });
  };

  return (
    <>
      <PageMeta
        title="Sign In | AstroApp"
        description="Sign in to your astrology dashboard"
      />
      <AuthLayout>
        <SignInForm onLoginSuccess={handleLoginSuccess} currentRole={validRole} />
      </AuthLayout>
    </>
  );
}