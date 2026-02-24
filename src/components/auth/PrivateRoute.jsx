import { Navigate, useLocation } from "react-router-dom";
import { getUser, setLocalKey } from "../../utils/commonfunction";

const PrivateRoute = ({ children, requiredRole = null }) => {
  const location = useLocation();

  // Get user data specific to the required role
  // If requiredRole is 'restaurant', look for 'restaurant' or 'staff' depending on logic
  // But strictly speaking, if I guard /restaurant/* with 'restaurant', staff should also access it?
  // Current logic seems to imply staff has their own role.

  let userData = getUser(requiredRole);

  // Special handling: 'restaurant' routes can be accessed by 'staff' (usually)
  // BUT the user complains about redirection issues.
  // If requiredRole is 'restaurant', we should accept 'staff' too? 
  // actually staff has their own workspace usually.

  if (requiredRole === 'restaurant' && !userData) {
    // Logic to check if staff is logged in and tries to access restaurant routes?
    // Or maybe we treat them separate.
    const staffUser = getUser('staff');
    if (staffUser && staffUser.token) userData = staffUser;
  }

  if (requiredRole === 'staff' && !userData) {
    userData = getUser('staff');
  }

  // Not logged in → redirect to login
  if (!userData || !userData.token) {
    // Save return URL
    setLocalKey("return_url", location.pathname + location.search);

    // Redirect to specific login page
    if (requiredRole === 'restaurant') return <Navigate to="/restaurant/login" replace />;
    if (requiredRole === 'admin') return <Navigate to="/admin/login" replace />;
    if (requiredRole === 'staff') return <Navigate to="/staff-login" replace />;

    return <Navigate to="/" replace />;
  }

  // Role Mismatch Check
  // If we required 'restaurant' but got 'staff', is that okay?
  // The system seems to separate them.
  if (requiredRole && userData.role !== requiredRole) {
    // Allow staff to access restaurant routes? 
    // Based on previous code: if currentRole === 'staff' && path === '/restaurant' -> redirect to kitchen

    if (requiredRole === 'restaurant' && userData.role === 'staff') {
      // Allow, but maybe redirect to kitchen if they hit root?
      // The route specific logic handles that.
      return children;
    }

    // Otherwise, redirect to their home
    if (userData.role === "admin") return <Navigate to="/admin/dashboard" />;
    if (userData.role === "restaurant") return <Navigate to="/restaurant/dashboard" />;
    if (userData.role === "staff") return <Navigate to="/staff/kitchen" />;

    return <Navigate to="/" replace />;
  }

  return children;
};

export default PrivateRoute;