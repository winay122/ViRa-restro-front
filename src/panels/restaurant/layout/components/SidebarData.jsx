import {
    FaThLarge,
    FaUtensils,
    FaClipboardList,
    FaChartLine,
    FaChair,
    FaQrcode,
    FaCog
} from "react-icons/fa";

export const sidebarMenus = {
    dashboard: {
        id: 'dashboard',
        title: "Dashboard",
        icon: <FaThLarge />,
        path: "/restaurant"
    },
    tables: {
        id: 'tables',
        title: "Table Management",
        icon: <FaChair />,
        links: [
            { path: "/restaurant/tables/list", label: "Manage Tables" },
            { path: "/restaurant/tables/reservations", label: "Reservations" },
            { path: "/restaurant/tables/qr-codes", label: "QR Codes", icon: <FaQrcode /> },
        ],
    },
    orders: {
        id: 'orders',
        title: "Orders",
        icon: <FaClipboardList />,
        links: [
            { path: "/restaurant/orders/live", label: "Live Orders" },
            { path: "/restaurant/orders/history", label: "Order History" },
            { path: "/restaurant/orders/kitchen", label: "Kitchen View" },
        ]
    },
    sales: {
        id: 'sales',
        title: "Sales & Analytics",
        icon: <FaChartLine />,
        links: [
            { path: "/restaurant/sales/daily", label: "Daily Sales" },
            { path: "/restaurant/sales/earnings", label: "Earnings Report" },
        ],
    },
    menu: {
        id: 'menu',
        title: "Menu Setup",
        icon: <FaUtensils />,
        links: [
            { path: "/restaurant/menu/categories", label: "Categories" },
            { path: "/restaurant/menu/items", label: "Menu Items" },
            { path: "/restaurant/menu/add", label: "Add New Dish" },
        ],
    },
    settings: {
        id: 'settings',
        title: "Settings",
        icon: <FaCog />,
        links: [
            { path: "/restaurant/settings/profile", label: "Restaurant Profile" },
        ]
    }
};
