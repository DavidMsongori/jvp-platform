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
        <div className="dashboard-loading-spinner" />
        <p>Loading your dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="dashboard-empty">
        <div className="dashboard-empty-icon">!</div>
        <h3>Unable to load dashboard</h3>
        <p>{error}</p>
      </div>
    );
  }

  const firstName =
    member?.firstName ||
    member?.fullName?.trim()?.split(" ")[0] ||
    "Member";

  return (
    <main className="member-dashboard">
      <section className="dashboard-welcome">
        <div className="dashboard-welcome-content">
          <span className="dashboard-eyebrow">
            JVP CONNECT · MEMBER PORTAL
          </span>

          <h1>Welcome back, {firstName}!</h1>

          <p>
            Stay connected with your membership, events and opportunities
            across the Jumuiya ya Vijana wa Pwani community.
          </p>
        </div>

        <div className="dashboard-welcome-avatar">
  <img
    src={member?.profilePhoto || "/images/default-avatar.png"}
    alt={`${firstName}'s profile`}
    onError={(event) => {
      event.currentTarget.onerror = null;
      event.currentTarget.src = "/images/default-avatar.png";
    }}
  />
  <span className="dashboard-avatar-status" />
</div>
      </section>

      <section className="dashboard-section">
        <div className="dashboard-section-heading">
          <div>
            <span className="dashboard-section-kicker">YOUR ACCOUNT</span>
            <h2>Membership overview</h2>
          </div>
          <p>Your membership at a glance</p>
        </div>

        <DashboardStats
          member={member}
          statistics={statistics}
          completion={dashboard?.completion}
        />
      </section>

      <QuickActions />

      {leadership?.isLeader && (
        <section className="dashboard-section dashboard-leadership-section">
          <div className="dashboard-section-heading">
            <div>
              <span className="dashboard-section-kicker">
                LEADERSHIP
              </span>
              <h2>Your leadership workspace</h2>
            </div>
          </div>

          <LeadershipSnapshot />
        </section>
      )}
    </main>
  );
}

export default Dashboard;