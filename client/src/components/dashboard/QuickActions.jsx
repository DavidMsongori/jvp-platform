import { Link } from "react-router-dom";

import {
  UserRound,
  BadgeCheck,
  CalendarDays,
  Bell,
  Settings,
  BriefcaseBusiness,
  Vote,
  ArrowUpRight,
} from "lucide-react";

import "./QuickActions.css";

function QuickActions() {
  const actions = [
    {
      title: "My Profile",
      description: "Manage your details",
      icon: UserRound,
      link: "/dashboard/profile",
      color: "blue",
    },
    {
      title: "Membership Card",
      description: "View your member card",
      icon: BadgeCheck,
      link: "/dashboard/membership-card",
      color: "green",
    },
    {
      title: "Events",
      description: "Explore and register",
      icon: CalendarDays,
      link: "/dashboard/events",
      color: "purple",
    },
    {
      title: "Programmes",
      description: "Discover opportunities",
      icon: BriefcaseBusiness,
      link: "/dashboard/programs",
      color: "yellow",
    },
    {
      title: "Elections",
      description: "Participate and vote",
      icon: Vote,
      link: "/dashboard/elections",
      color: "navy",
    },
    {
      title: "Notifications",
      description: "View your updates",
      icon: Bell,
      link: "/dashboard/notifications",
      color: "teal",
    },
    {
      title: "Settings",
      description: "Manage preferences",
      icon: Settings,
      link: "/dashboard/settings",
      color: "red",
    },
  ];

  return (
    <section className="quick-actions">
      <div className="quick-actions-header">
        <div>
          <span className="dashboard-section-kicker">MEMBER SERVICES</span>
          <h2>Quick Actions</h2>
          <p>Everything you need to stay active in JVP Connect.</p>
        </div>
      </div>

      <div className="quick-actions-grid">
        {actions.map((action) => {
          const Icon = action.icon;

          return (
            <Link
              key={action.title}
              to={action.link}
              className={`quick-action ${action.color}`}
            >
              <div className="action-icon">
                <Icon size={22} strokeWidth={2} />
              </div>

              <div className="action-content">
                <span className="action-title">{action.title}</span>
                <span className="action-description">
                  {action.description}
                </span>
              </div>

              <ArrowUpRight
                className="action-arrow"
                size={17}
                aria-hidden="true"
              />
            </Link>
          );
        })}
      </div>
    </section>
  );
}

export default QuickActions;