import React, { lazy, Suspense } from "react";
import { Routes, Route, Navigate } from "react-router-dom";
import StaffLayout from "./layout/StaffLayout.jsx";

// Lazy Load Pages
const KitchenView = lazy(() => import("./pages/orders/KitchenView.jsx"));
const PageNotFound = lazy(() => import("../../components/common/PageNotFound.jsx"));

const LoadingFallback = () => (
    <div className="flex items-center justify-center h-full min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-brand-500"></div>
    </div>
);

export default function StaffRoutes() {
    return (
        <Suspense fallback={<LoadingFallback />}>
            <Routes>
                <Route element={<StaffLayout />}>
                    <Route index element={<Navigate to="kitchen" replace />} />
                    <Route path="kitchen" element={<KitchenView />} />

                    {/* Future staff routes (e.g. Waiter view) can be added here */}

                    <Route path="*" element={<PageNotFound redirectTo="/staff/kitchen" />} />
                </Route>
            </Routes>
        </Suspense>
    );
}
