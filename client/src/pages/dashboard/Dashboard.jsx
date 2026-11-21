
import DashboardStats from "../../components/dashboard/DashboardStats";
import QuickActions from "../../components/dashboard/QuickActions";

import LeadershipSnapshot from "../../components/leadership/LeadershipSnapshot";

import { useDashboard } from "../../context/DashboardContext";

import "./Dashboard.css";

function Dashboard() {
  const {
    member,
    leadership,
    statistics,
    dashboard,
    loading,
    error,
  } = useDashboard();

  if (loading) {
    return (
      <div className="dashboard-loading">
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-empty">
        <h3>Unable to load dashboard</h3>
        <p>{error}</p>
      </div>
    );
  }

  return (
    <div className="member-dashboard">
      <DashboardStats
        member={member}
        statistics={statistics}
        completion={dashboard?.completion}
      />

      <QuickActions />

      {leadership?.isLeader && (
        <LeadershipSnapshot />
      )}
    </div>
  );
}

export default Dashboard;
