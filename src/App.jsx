import { Routes, Route, Navigate } from 'react-router-dom';
import AdminRoutes from './panels/admin/routes.jsx';
import RestaurantRoutes from './panels/restaurant/routes.jsx';
import StaffRoutes from './panels/restaurant/StaffRoutes.jsx';
import WebRoutes from './panels/web/routes.jsx';
import CustomerRoutes from './panels/customer/routes.jsx';
import PrivateRoute from './components/auth/PrivateRoute.jsx';
import RestrictedRoute from './components/auth/RestrictedRoute.jsx';
import Login from './components/auth/Login.jsx';
import SignUp from './components/auth/SignUp.jsx';
import ForgotPassword from './components/auth/ForgotPassword.jsx';
import PageNotFound from './components/common/PageNotFound.jsx';
// Assume you have a way to get user role from Redux (e.g., 'admin', 'user', null for guest)

import StaffLogin from './panels/restaurant/pages/auth/StaffLogin.jsx';

export default function App() {

  return (
    <Routes>
      {/* ==================== RESTRICTED ROUTES (Only Guests) ==================== */}
      <Route path="/admin/login" element={<RestrictedRoute role="admin"><Login role="admin" /></RestrictedRoute>} />
      <Route path="/restaurant/login" element={<RestrictedRoute role="restaurant"><Login role="restaurant" /></RestrictedRoute>} />

      <Route path={`/:role/login`} element={<RestrictedRoute><Login /></RestrictedRoute>} />
      <Route path={`/:role/signup`} element={<RestrictedRoute><SignUp /></RestrictedRoute>} />
      <Route path="/:role/forgot-password" element={<RestrictedRoute><ForgotPassword /></RestrictedRoute>} />
      <Route path="/staff-login" element={<RestrictedRoute><StaffLogin /></RestrictedRoute>} />


      {/* ==================== PRIVATE ADMIN ROUTES ==================== */}
      <Route path="/admin/*" element={<PrivateRoute requiredRole="admin"><AdminRoutes /></PrivateRoute>} />

      {/* ==================== PRIVATE RESTAURANT ROUTES ==================== */}
      <Route path="/restaurant/*" element={<PrivateRoute requiredRole="restaurant"><RestaurantRoutes /></PrivateRoute>} />

      {/* ==================== PRIVATE STAFF ROUTES ==================== */}
      <Route path="/staff/*" element={<PrivateRoute requiredRole="staff"><StaffRoutes /></PrivateRoute>} />

      {/* ==================== PUBLIC WEB ROUTES (Everyone) ==================== */}
      <Route path="/r/:restaurantId/*" element={<CustomerRoutes />} />
      <Route path="/" element={<WebRoutes />} />

      {/* ==================== 404 NOT FOUND (Must be last!) ==================== */}
      <Route path="*" element={<PageNotFound redirectTo="/" />} />
    </Routes>
  );
}