import React, { useState, useEffect } from "react";
import { useLocation, useNavigate, Outlet } from "react-router-dom";
import Navbar from "./components/Navbar";
import Sidebar from "./components/Sidebar";
import Footer from "./components/Footer";

import { sidebarMenus } from "./components/SidebarData.jsx";
import { useAuth } from "../../../contexts/AuthContext";
import { initSocket } from "../../../utils/socket";
import Swal from "sweetalert2";

export default function RestaurantLayout() {
    const [isMobileSidebarOpen, setMobileSidebarOpen] = useState(false);
    const [activeCategory, setActiveCategory] = useState("dashboard");
    const location = useLocation();
    const navigate = useNavigate();

    // 1. Sync State with URL logic
    useEffect(() => {
        const path = location.pathname;
        if (path === "/restaurant" || path === "/restaurant/") {
            setActiveCategory("dashboard");
        } else if (path.includes("/sales") || path.includes("/earnings")) {
            setActiveCategory("sales");
        } else if (path.includes("/menu")) {
            setActiveCategory("menu");
        } else if (path.includes("/topics") || path.includes("/tables") || path.includes("/reservations") || path.includes("/qr-codes")) {
            setActiveCategory("tables");
        } else if (path.includes("/orders")) {
            setActiveCategory("orders");
        } else if (path.includes("/settings")) {
            setActiveCategory("settings");
        }
    }, [location]);

    // --- GLOBAL NOTIFICATION MANAGER ---
    // This ensures we only have ONE listener for the entire app session
    const { restaurantUser } = useAuth();
    const restaurantId = restaurantUser?.restaurantId || restaurantUser?.id;

    useEffect(() => {
        if (!restaurantId) return;

        // Request permission if not granted
        if (Notification.permission !== 'granted') {
            Notification.requestPermission();
        }

        const socket = initSocket(localStorage.getItem('vira_token'));
        socket.emit('join_restaurant', restaurantId);

        const handleGlobalNewOrder = (newOrder) => {
            console.log("Global Notification: New Order", newOrder.id);

            // Browser Notification
            if (Notification.permission === 'granted') {
                new Notification("New Order Received!", {
                    body: `Order #${newOrder.idx || newOrder.id.slice(0, 4)} - Table ${newOrder.table?.number || 'N/A'}`,
                    icon: '/vite.svg',
                    tag: `global-order-${newOrder.id}` // Tag prevents stacking
                });
            }

            // Toast / Alert
            Swal.fire({
                title: 'New Order!',
                text: `Order #${newOrder.idx || newOrder.id.slice(0, 4)} received`,
                icon: 'info',
                toast: true,
                position: 'top-end',
                showConfirmButton: false,
                timer: 5000,
                timerProgressBar: true
            });

            // Optional: Play Sound
            try {
                const audio = new Audio('/notification.mp3'); // Ensure this file exists or use a url
                audio.play().catch(e => console.log("Audio play failed", e));
            } catch (error) {
                // Ignore audio errors
            }
        };

        socket.on('new-order', handleGlobalNewOrder);

        return () => {
            socket.off('new-order', handleGlobalNewOrder);
        };
    }, [restaurantId]);

    // Sync Restaurant Data (Theme, Name, etc.) from Server on Mount
    const { updateUser } = useAuth();
    useEffect(() => {
        if (restaurantId) {
            import("../services/restaurantService").then(({ getRestaurant }) => {
                getRestaurant(restaurantId).then((data) => {
                    if (data && data.primaryColor) {
                        // Only update if we have data. 
                        // Check if update is needed to avoid unnecessary Renders?
                        // updateUser handles merging.
                        updateUser({
                            primaryColor: data.primaryColor,
                            brand_color: data.primaryColor, // Backward compat
                            logo: data.logo,
                            name: data.name
                        }, "restaurant");
                    }
                }).catch(err => console.error("Sync failed", err));
            });
        }
    }, [restaurantId]);
    // -----------------------------------

    // 2. Navigation Handlers
    const toggleMobileSidebar = () => setMobileSidebarOpen(!isMobileSidebarOpen);

    const handleCategoryChange = (category) => {
        setActiveCategory(category);

        if (category === "dashboard") {
            navigate("/restaurant");
            setMobileSidebarOpen(false);
        } else {
            // Auto-navigate to first sub-link
            const selectedMenu = sidebarMenus[category];
            if (selectedMenu && selectedMenu.links && selectedMenu.links.length > 0) {
                navigate(selectedMenu.links[0].path);
            }

            // If on mobile, open sidebar to show submenu links
            if (window.innerWidth < 768) {
                setMobileSidebarOpen(true);
            }
        }
    };

    const isDashboard = activeCategory === "dashboard";

    return (
        <div className="flex h-screen bg-gradient-to-br from-gray-50 via-gray-100 to-brand-50 overflow-hidden relative font-sans text-gray-800 dark:from-gray-900 dark:via-gray-900 dark:to-gray-800 dark:text-gray-100 transition-colors duration-500">

            {/* --- MOBILE OVERLAY --- */}
            <div
                className={`fixed inset-0 z-20 bg-gray-900/40 backdrop-blur-sm transition-opacity duration-300 md:hidden
          ${isMobileSidebarOpen ? "opacity-100 pointer-events-auto" : "opacity-0 pointer-events-none"}
        `}
                onClick={() => setMobileSidebarOpen(false)}
            />

            {/* --- SIDEBAR --- */}
            <Sidebar
                isOpen={isMobileSidebarOpen}
                activeCategory={activeCategory}
                setActiveCategory={handleCategoryChange}
                closeSidebar={() => setMobileSidebarOpen(false)}
                isVisibleOnDesktop={!isDashboard}
            />

            {/* --- MAIN WRAPPER --- */}
            <div className="flex-1 flex flex-col min-w-0 transition-all duration-300 ease-out">

                <Navbar
                    toggleSidebar={toggleMobileSidebar}
                    activeCategory={activeCategory}
                    handleCategoryChange={handleCategoryChange}
                />

                {/* --- SCROLLABLE CONTENT AREA --- */}
                <main className="flex-1 overflow-y-auto scroll-smooth custom-scrollbar">
                    <div className="flex flex-col min-h-full">

                        {/* Page Content */}
                        <div className={`
              flex-1 w-full mx-auto animate-slide-up
              ${location.pathname.includes('/orders/live') || location.pathname.includes('/orders/kitchen')
                                ? "max-w-[100%] p-2 md:p-4"
                                : `p-4 md:p-8 ${isDashboard ? "max-w-7xl" : "max-w-6xl"}`
                            }
            `}>
                            <Outlet />
                        </div>

                        {/* Footer Component */}
                        <Footer />

                    </div>
                </main>
            </div>
        </div>
    );
}
