import React, { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import RestaurantLayout from "./layout/RestaurantLayout.jsx";
import { useAuth } from "../../contexts/AuthContext";
import PageNotFound from "../../components/common/PageNotFound.jsx";
import Login from "../../components/auth/Login";
import Register from "../../components/auth/SignUp";
import StaffLogin from "./pages/auth/StaffLogin";

// Lazy Load Pages
const RestaurantDashboard = lazy(() => import("./pages/RestaurantDashboard.jsx"));

// Menu
const Categories = lazy(() => import("./pages/menu/Categories.jsx"));
const MenuItems = lazy(() => import("./pages/menu/MenuItems.jsx"));
const AddDish = lazy(() => import("./pages/menu/AddDish.jsx"));
const ViewDish = lazy(() => import("./pages/menu/ViewDish.jsx"));

// Tables
const TableList = lazy(() => import("./pages/tables/TableList.jsx"));
const Reservations = lazy(() => import("./pages/tables/Reservations.jsx"));
const QRCodes = lazy(() => import("./pages/tables/QRCodes.jsx"));

// Orders
const LiveOrders = lazy(() => import("./pages/orders/LiveOrders.jsx"));
const OrderHistory = lazy(() => import("./pages/orders/OrderHistory.jsx"));
const KitchenView = lazy(() => import("./pages/orders/KitchenView.jsx"));

// Sales
const DailySales = lazy(() => import("./pages/sales/DailySales.jsx"));

// Settings
const Settings = lazy(() => import("./pages/settings/Settings.jsx"));

const LoadingFallback = () => (
    <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
    </div>
);

export default function RestaurantRoutes() {
    const { restaurantUser, currentRole, loading } = useAuth();

    if (loading) return <div className="h-screen flex items-center justify-center">Loading...</div>;

    // Staff Redirection
    if (currentRole === 'staff' && window.location.pathname === '/restaurant') {
        return <Navigate to="/restaurant/orders/kitchen" replace />;
    }

    return (
        <Suspense fallback={<LoadingFallback />}>
            <Routes>
                {/* Public Auth Routes */}
                <Route path="/login" element={restaurantUser ? <Navigate to="/restaurant/dashboard" /> : <Login />} />
                <Route path="/staff-login" element={restaurantUser ? <Navigate to="/restaurant/orders/kitchen" /> : <StaffLogin />} />
                <Route path="/register" element={restaurantUser ? <Navigate to="/restaurant/dashboard" /> : <Register />} />

                {/* Protected Restaurant Routes */}
                <Route element={<RestaurantLayout />}>
                    <Route index element={currentRole === 'staff' ? <Navigate to="orders/kitchen" replace /> : <RestaurantDashboard />} />

                    {/* Menu Management */}
                    <Route path="menu/categories" element={<Categories />} />
                    <Route path="menu/items" element={<MenuItems />} />
                    <Route path="menu/add" element={<AddDish />} />
                    <Route path="menu/edit/:id" element={<AddDish />} />
                    <Route path="menu/view/:id" element={<ViewDish />} />

                    {/* Table Management */}
                    <Route path="tables/list" element={<TableList />} />
                    <Route path="tables/reservations" element={<Reservations />} />
                    <Route path="tables/qr-codes" element={<QRCodes />} />

                    {/* Orders */}
                    <Route path="orders/live" element={<LiveOrders />} />
                    <Route path="orders/history" element={<OrderHistory />} />
                    <Route path="orders/kitchen" element={<KitchenView />} />

                    {/* Sales */}
                    <Route path="sales/daily" element={<DailySales />} />
                    <Route path="sales/earnings" element={<Navigate to="daily" replace />} />

                    {/* Settings */}
                    <Route path="settings" element={<Settings />} />
                    <Route path="settings/profile" element={<Navigate to="/restaurant/settings" replace />} />

                    <Route path="*" element={<PageNotFound redirectTo="/restaurant" />} />
                </Route>
            </Routes>
        </Suspense>
    );
}
