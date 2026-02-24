import React from 'react';
import { Routes, Route } from 'react-router-dom';
import CustomerLayout from './CustomerLayout';
import Menu from './pages/Menu';
import Cart from './pages/Cart';
import OrderTracking from './pages/OrderTracking';
import CustomerHistory from './pages/CustomerHistory';
import TrackOrderPage from './pages/TrackOrderPage';
import ErrorBoundary from '../../components/common/ErrorBoundary';

export default function CustomerRoutes() {
    return (
        <Routes>
            <Route element={
                <ErrorBoundary key="customer-layout">
                    <CustomerLayout />
                </ErrorBoundary>
            }>
                <Route index element={<Menu />} />
                <Route path="cart" element={<Cart />} />
                <Route path="track" element={<TrackOrderPage />} />
                <Route path="history" element={<CustomerHistory />} />
                <Route path="order/:orderId" element={<OrderTracking />} />

                <Route path="t/:tableId" element={<Menu />} />
                <Route path="t/:tableId/cart" element={<Cart />} />
                <Route path="t/:tableId/order/:orderId" element={<OrderTracking />} />
                <Route path="t/:tableId/history" element={<CustomerHistory />} />
                <Route path="t/:tableId/track" element={<TrackOrderPage />} />
            </Route>
        </Routes>
    );
}
