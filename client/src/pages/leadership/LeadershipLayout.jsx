import {
  useEffect,
  useState,
} from "react";

import {
  Navigate,
  Outlet,
  useLocation,
} from "react-router-dom";

import { DashboardProvider, useDashboard } from "../../context/DashboardContext";
import { ProfileProvider } from "../../context/ProfileContext";

import LeadershipSidebar from "../../components/leadership/sidebar/LeadershipSidebar";
import LeadershipHeader from "../../components/leadership/header/LeadershipHeader";

import "./LeadershipLayout.css";

function LeadershipLayoutContent() {
  const location = useLocation();

  const {
    loading,
    isLeader,
    leadership,
    leaderId,
    position,
    category,
  } = useDashboard();

  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  useEffect(() => {
    setMobileOpen(false);
  }, [location.pathname]);

  useEffect(() => {
    if (!mobileOpen) {
      document.body.style.overflow = "";
      return;
    }

    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const handleSidebarToggle = () => {
    if (window.innerWidth <= 768) {
      setMobileOpen((current) => !current);
      return;
    }

    setCollapsed((current) => !current);
  };

  if (loading) {
    return (
      <div className="leadership-loading">
        Loading Leadership Workspace...
      </div>
    );
  }

  if (!isLeader) {
    return <Navigate to="/dashboard" replace />;
  }

  return (
    <div
      className={`leadership-layout ${
        collapsed ? "collapsed" : ""
      }`}
    >
      {mobileOpen && (
        <button
          type="button"
          className="leadership-sidebar-overlay"
          onClick={() => setMobileOpen(false)}
          aria-label="Close leadership navigation"
        />
      )}

      <LeadershipSidebar
        collapsed={collapsed}
        mobileOpen={mobileOpen}
        onClose={() => setMobileOpen(false)}
        leadership={leadership}
        leaderId={leaderId}
        position={position}
        category={category}
      />

      <div className="leadership-main">
        <LeadershipHeader
          collapsed={collapsed}
          setCollapsed={handleSidebarToggle}
          leadership={leadership}
          leaderId={leaderId}
          position={position}
          category={category}
        />

        <main className="leadership-content">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

function LeadershipLayout() {
  return (
    <DashboardProvider>
      <ProfileProvider>
        <LeadershipLayoutContent />
      </ProfileProvider>
    </DashboardProvider>
  );
}

export default LeadershipLayout;
