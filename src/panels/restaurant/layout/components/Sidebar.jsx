import React, { useState, useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth } from "../../../../contexts/AuthContext";
import { FaTimes, FaChevronRight, FaArrowLeft, FaThLarge } from "react-icons/fa";
import { sidebarMenus } from "./SidebarData.jsx";

export default function Sidebar({
    isOpen,
    activeCategory,
    setActiveCategory,
    closeSidebar,
    isVisibleOnDesktop = true
}) {
    const location = useLocation();
    const [mobileView, setMobileView] = useState("sub");

    useEffect(() => {
        // Reset to 'main' view when sidebar closes (on mobile)
        if (!isOpen) {
            setTimeout(() => setMobileView("main"), 300);
        }
    }, [isOpen]);

    const { currentRole } = useAuth(); // Get current role

    const isMobile = window.innerWidth < 768;
    // Mobile: 'main' shows categories, 'sub' shows links for selected category
    const showCategories = isMobile && mobileView === "main";

    // Staff Restriction Logic
    let displayMenus = { ...sidebarMenus };
    if (currentRole === 'staff') {
        // Staff only sees Orders -> Kitchen View
        displayMenus = {
            orders: {
                ...sidebarMenus.orders,
                links: sidebarMenus.orders.links.filter(link =>
                    link.path.includes('/orders/kitchen') || link.path.includes('/orders/live')
                )
            }
        };
        // Auto-select orders category if not selected
        if (activeCategory !== 'orders') {
            // Ideally we should set this in useEffect but for render logic we can just use the filtered menu
        }
    }

    const currentMenu = displayMenus[activeCategory] || displayMenus["dashboard"] || Object.values(displayMenus)[0];

    // Safety check if still undefined (e.g. empty displayMenus)
    if (!currentMenu) return null;

    // For staff, if activeCategory is dashboard (default), they see empty. 
    // We'll handle redirection in routes, but for sidebar, let's ensure they see 'orders' if dashboard is empty/hidden.

    const isDashboard = activeCategory === 'dashboard' && displayMenus['dashboard'];

    return (
        <aside
            className={`
        fixed inset-y-0 left-0 z-30 
        bg-white/95 backdrop-blur-xl border-r border-gray-100 shadow-2xl shadow-brand-500/10
        transform transition-all duration-500 cubic-bezier(0.4, 0, 0.2, 1)
        flex flex-col overflow-hidden
        dark:bg-gray-900/95 dark:border-gray-800 dark:shadow-none
        
        /* Mobile Width & Position */
        w-80 ${isOpen ? "translate-x-0" : "-translate-x-full"}
        
        /* Desktop Logic */
        md:relative md:translate-x-0 md:shadow-none md:bg-transparent md:border-r-gray-200 dark:md:border-gray-800
        ${isVisibleOnDesktop ? "md:w-72 md:opacity-100" : "md:w-0 md:opacity-0 md:border-none"}
      `}
        >
            {/* --- HEADER --- */}
            <div className="h-16 shrink-0 flex items-center justify-between px-6">
                {isMobile && mobileView === "sub" ? (
                    <button
                        onClick={() => setMobileView("main")}
                        className="flex items-center gap-2 text-sm font-bold text-brand-600 hover:text-brand-800 transition-colors bg-brand-50 px-3 py-1.5 rounded-full dark:bg-brand-500/10 dark:text-brand-400 dark:hover:text-brand-300"
                    >
                        <FaArrowLeft /> Back
                    </button>
                ) : (
                    <div className="flex flex-col min-w-0">
                        <span className="text-xs font-bold text-gray-400 uppercase tracking-widest whitespace-nowrap dark:text-gray-500">
                            {showCategories ? "Navigation" : "Section"}
                        </span>
                        <span className="font-extrabold text-xl text-transparent bg-clip-text bg-gradient-to-r from-gray-800 to-brand-600 whitespace-nowrap dark:from-white dark:to-brand-400">
                            {showCategories ? "Menu" : currentMenu.title}
                        </span>
                    </div>
                )}

                <button onClick={closeSidebar} className="md:hidden p-2 rounded-full hover:bg-red-50 text-gray-400 hover:text-red-500 transition-colors dark:hover:bg-red-500/10">
                    <FaTimes size={20} />
                </button>
            </div>

            {/* --- CONTENT --- */}
            <div className="flex-1 overflow-y-auto px-4 pb-4 scrollbar-hide">

                {/* MOBILE: CATEGORIES LIST */}
                {showCategories && (
                    <div className="space-y-3 animate-fade-in mt-2">

                        {/* Dashboard Button */}
                        <button
                            onClick={() => { setActiveCategory("dashboard"); closeSidebar(); }}
                            className="w-full flex items-center gap-4 p-4 rounded-2xl bg-brand-600 text-white shadow-lg shadow-brand-500/30"
                        >
                            <span className="text-xl"><FaThLarge /></span>
                            <span className="font-bold">Dashboard Home</span>
                        </button>

                        {Object.entries(sidebarMenus).map(([key, menu], idx) => {
                            if (key === 'dashboard') return null;

                            return (
                                <button
                                    key={key}
                                    onClick={() => { setActiveCategory(key); setMobileView("sub"); }}
                                    style={{ animationDelay: `${idx * 50}ms` }}
                                    className="w-full relative overflow-hidden group p-4 rounded-2xl text-left transition-all duration-300 hover:shadow-lg hover:shadow-brand-500/20 border border-gray-100 bg-white dark:bg-gray-800 dark:border-gray-700 dark:hover:shadow-none dark:hover:bg-gray-700"
                                >
                                    <div className="flex items-center justify-between relative z-10">
                                        <div className="flex items-center gap-4">
                                            <span className="text-2xl text-brand-500 dark:text-brand-400">{menu.icon}</span>
                                            <div>
                                                <h3 className="font-bold text-gray-700 group-hover:text-brand-600 dark:text-gray-200 dark:group-hover:text-white">{menu.title}</h3>
                                            </div>
                                        </div>
                                        <FaChevronRight className="text-gray-300 group-hover:text-brand-400 dark:text-gray-600" />
                                    </div>
                                </button>
                            )
                        })}
                    </div>
                )}

                {/* SUB-MENU LINKS (Desktop & Mobile Subview) */}
                {!showCategories && !isDashboard && currentMenu.links && (
                    <nav className="space-y-1 mt-2">
                        {currentMenu.links.map((link, index) => {
                            const isActive = location.pathname === link.path;
                            return (
                                <Link
                                    key={index}
                                    to={link.path}
                                    onClick={() => isMobile && closeSidebar()}
                                    className={`
                    group flex items-center gap-4 px-4 py-3.5 rounded-xl text-sm font-medium transition-all duration-200 relative overflow-hidden
                    ${isActive
                                            ? "text-white shadow-lg shadow-brand-500/30"
                                            : "text-gray-500 hover:bg-white hover:text-brand-600 hover:shadow-sm dark:text-gray-400 dark:hover:bg-white/5 dark:hover:text-brand-400 dark:hover:shadow-none"}
                  `}
                                >
                                    {isActive && <div className="absolute inset-0 bg-gradient-to-r from-brand-600 to-brand-500" />}

                                    <span className="relative z-10 flex items-center justify-center w-6">
                                        <span className={`w-2 h-2 rounded-full transition-all duration-300 ${isActive ? "bg-white scale-125" : "bg-gray-300 group-hover:bg-brand-400 dark:bg-gray-600"}`} />
                                    </span>
                                    <span className="relative z-10 whitespace-nowrap">{link.icon ? <span className="mr-2 inline-flex">{link.icon}</span> : null}{link.label}</span>
                                </Link>
                            );
                        })}
                    </nav>
                )}
            </div>
        </aside>
    );
}
