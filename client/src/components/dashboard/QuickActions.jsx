
import { Link } from "react-router-dom";

import {
  UserRound,
  BadgeCheck,
  CalendarDays,
  Bell,
  Settings,
  BriefcaseBusiness,
} from "lucide-react";

import "./QuickActions.css";

function QuickActions() {
  const actions = [
    {
      title: "My Profile",
      icon: <UserRound size={23} />,
      link: "/dashboard/profile",
      color: "blue",
    },
    {
      title: "Membership Card",
      icon: <BadgeCheck size={23} />,
      link: "/dashboard/membership-card",
      color: "green",
    },
    {
      title: "Events",
      icon: <CalendarDays size={23} />,
      link: "/dashboard/events",
      color: "purple",
    },
    {
      title: "Programmes",
      icon: <BriefcaseBusiness size={23} />,
      link: "/dashboard/programs",
      color: "yellow",
    },
    {
      title: "Notifications",
      icon: <Bell size={23} />,
      link: "/dashboard/notifications",
      color: "teal",
    },
    {
      title: "Settings",
      icon: <Settings size={23} />,
      link: "/dashboard/settings",
      color: "red",
    },
  ];

  return (
    <section className="quick-actions">
      <div className="widget-header">
        <div>
          <h2>Quick Actions</h2>
          <p>Access your membership features</p>
        </div>
      </div>

      <div className="quick-actions-grid">
        {actions.map((action) => (
          <Link
            key={action.title}
            to={action.link}
            className={`quick-action ${action.color}`}
          >
            <div className="action-icon">
              {action.icon}
            </div>

            <span>{action.title}</span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export default QuickActions;
