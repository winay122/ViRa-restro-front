import { Outlet } from "react-router-dom";
import { SidebarProvider, useSidebar } from "../../../contexts/SidebarContext";
import AdminSidebar from "../components/AdminSidebar";
import AdminHeader from "../components/AdminHeader";
import Backdrop from "./Backdrop";

const LayoutContent = () => {
  const { isExpanded, isHovered, isMobileOpen } = useSidebar();

  return (
    <div className="min-h-screen flex bg-gray-50 dark:bg-gray-dark text-gray-900 dark:text-gray-100">
      {/* Sidebar Wrapper */}
      <div className="relative">
        <AdminSidebar />
        <Backdrop />
      </div>

      {/* Main Content Area */}
      <div
        className={`flex-1 flex flex-col transition-all duration-300 ease-in-out overflow-x-hidden
          ${isExpanded || isHovered ? "lg:ml-[290px]" : "lg:ml-[90px]"}
          ${isMobileOpen ? "ml-0" : ""}`}
      >
        {/* Header */}
        <AdminHeader />

        {/* Page Content (Outlet) */}
        <main className="flex-1 p-4 md:p-6 lg:p-8 bg-gray-50 dark:bg-gray-dark overflow-x-hidden">
          <div className="mx-auto max-w-[--breakpoint-2xl]">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

const AdminLayout = () => {
  return (
    <SidebarProvider>
      <LayoutContent />
    </SidebarProvider>
  );
};

export default AdminLayout;