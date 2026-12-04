import { useState } from "react";
import { Outlet } from "react-router-dom";

import Sidebar from "../components/layout/Sidebar";
import Topbar from "../components/layout/Topbar";

export default function DashboardLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const handleSidebarToggle = () => {
    setSidebarOpen((prev) => !prev);
  };

  const handleSidebarClose = () => {
    setSidebarOpen(false);
  };

  return (
    <div className="dashboard-layout">
      <Sidebar isOpen={sidebarOpen} onClose={handleSidebarClose} />

      <div className="main-area">
        <Topbar onMenuClick={handleSidebarToggle} sidebarOpen={sidebarOpen} />

        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
