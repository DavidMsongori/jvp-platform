
import { Link } from "react-router-dom";
import {
  ArrowRight,
  CalendarDays,
  Megaphone,
  ChartNoAxesCombined,
  Users,
} from "lucide-react";

import { useDashboard } from "../../context/DashboardContext";

import "./LeadershipSnapshot.css";

function LeadershipSnapshot() {
  const {
    leadership,
    statistics,
    events = [],
    notifications = [],
  } = useDashboard();

  if (!leadership?.isLeader) {
    return null;
  }

  const upcomingMeetings = events.length;

  const unreadAnnouncements = notifications.filter(
    (notification) => !notification.read
  ).length;

  const cards = [
    {
      title: "Members Served",
      value: statistics?.membersServed ?? 0,
      icon: Users,
      color: "blue",
    },
    {
      title: "Performance",
      value: `${statistics?.performanceScore ?? 0}%`,
      icon: ChartNoAxesCombined,
      color: "yellow",
    },
    {
      title: "Upcoming Meetings",
      value: upcomingMeetings,
      icon: CalendarDays,
      color: "purple",
    },
    {
      title: "Announcements",
      value: unreadAnnouncements,
      icon: Megaphone,
      color: "teal",
    },
  ];

  return (
    <section className="leadership-snapshot">
      <div className="snapshot-header">
        <div className="snapshot-heading">
          <span className="snapshot-eyebrow">
            JVP LEADERSHIP
          </span>

          <h2>Leadership Workspace</h2>

          <p>
            {leadership.position || "Leadership Position"}
            {leadership.category && ` • ${leadership.category}`}
          </p>
        </div>

        <Link
          to="/workspace/leadership"
          className="snapshot-button"
        >
          Open Workspace
          <ArrowRight size={17} />
        </Link>
      </div>

      <div className="snapshot-grid">
        {cards.map((card) => {
          const Icon = card.icon;

          return (
            <article
              className={`snapshot-card ${card.color}`}
              key={card.title}
            >
              <div className="snapshot-icon">
                <Icon size={23} strokeWidth={2} />
              </div>

              <div className="snapshot-card-content">
                <span>{card.title}</span>
                <strong>{card.value}</strong>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default LeadershipSnapshot;
