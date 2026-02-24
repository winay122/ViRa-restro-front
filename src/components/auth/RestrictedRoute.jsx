import { Navigate, useParams } from "react-router-dom";
import { getUser } from "../../utils/commonfunction";

const RestrictedRoute = ({ children, role: propRole }) => {
  const params = useParams();
  const role = propRole || params.role || "admin";
  const userData = getUser(role);

  if (userData && userData.token) {
    // Redirect logged-in users based on role
    if (userData.role === "super_admin") return <Navigate to="/admin" />;
    if (userData.role === "admin") return <Navigate to="/admin" />;
    if (userData.role === "restaurant") return <Navigate to="/restaurant" />;
    if (userData.role === "staff") return <Navigate to="/staff/kitchen" />;

    // Default fallback: If data implies logged in but role is unrecognized, 
    // it is likely corrupt. We should allow the user to see the login page 
    // to re-authenticate (essentially ignoring the bad session).
    return children;
  }

  return children;
};

export default RestrictedRoute;