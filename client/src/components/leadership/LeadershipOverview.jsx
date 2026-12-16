
import {
  Shield,
  BadgeCheck,
  CreditCard,
  CalendarClock,
  CheckCircle2,
  ArrowUpRight,
} from "lucide-react";

import { useDashboard } from "../../context/DashboardContext";

import "./LeadershipOverview.css";

function LeadershipOverview() {
  const { leadership } = useDashboard();

  if (!leadership?.isLeader) {
    return null;
  }

  const appointed =
    leadership.appointedAt || leadership.createdAt;

  const appointmentDate = appointed
    ? new Date(appointed).toLocaleDateString("en-KE", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "Not set";

  const overviewItems = [
    {
      label: "Leadership Position",
      value: leadership.position || "Not specified",
      icon: Shield,
      className: "role",
    },
    {
      label: "Leadership Category",
      value: leadership.category || "Not specified",
      icon: BadgeCheck,
      className: "category",
    },
    {
      label: "Leadership Card",
      value: leadership.hasLeadershipCard
        ? "Available"
        : "Pending",
      icon: CreditCard,
      className: "card",
      status: leadership.hasLeadershipCard
        ? "success"
        : "pending",
    },
    {
      label: "Appointment Date",
      value: appointmentDate,
      icon: CalendarClock,
      className: "appointment",
    },
  ];

  return (
    <section className="leadership-overview">
      {/* HEADER */}
      <div className="leadership-overview-header">
        <div className="leadership-header-content">
          <div className="leadership-heading-icon">
            <Shield size={19} />
          </div>

          <div>
            <div className="leadership-title-row">
              <h3>Leadership Overview</h3>

              <span className="leadership-active-badge">
                <span className="leadership-active-dot" />
                Active
              </span>
            </div>

            <p>
              Your leadership appointment, credentials and
              workspace access at a glance.
            </p>
          </div>
        </div>

        <div className="leadership-header-decoration">
          <ArrowUpRight size={20} />
        </div>
      </div>

      {/* OVERVIEW CARDS */}
      <div className="leadership-overview-grid">
        {overviewItems.map((item) => {
          const Icon = item.icon;

          return (
            <div
              className={`overview-card overview-card-${item.className}`}
              key={item.label}
            >
              <div className="overview-card-top">
                <div className="overview-icon">
                  <Icon size={20} strokeWidth={2} />
                </div>

                {item.status && (
                  <span
                    className={`overview-status overview-status-${item.status}`}
                  >
                    {item.status === "success"
                      ? "Issued"
                      : "Awaiting"}
                  </span>
                )}
              </div>

              <div className="overview-card-content">
                <span className="overview-card-label">
                  {item.label}
                </span>

                <strong className="overview-card-value">
                  {item.value}
                </strong>
              </div>
            </div>
          );
        })}
      </div>

      {/* FOOTER STATUS */}
      <div className="leadership-overview-footer">
        <div className="leadership-footer-heading">
          <span className="leadership-footer-indicator">
            <CheckCircle2 size={17} />
          </span>

          <div>
            <strong>Leadership standing</strong>
            <span>Your leadership access information</span>
          </div>
        </div>

        <div className="leadership-footer-statuses">
          <div className="leadership-footer-item">
            <span className="footer-status-dot success" />
            <span>Leadership Active</span>
          </div>

          <div className="leadership-footer-item">
            <span className="footer-status-dot success" />
            <span>Workspace Enabled</span>
          </div>
        </div>
      </div>
    </section>
  );
}

export default LeadershipOverview;
