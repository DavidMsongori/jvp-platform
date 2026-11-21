
import {
  CreditCard,
  ShieldCheck,
  MapPin,
  Wallet,
  CalendarDays,
  UserRoundCheck,
} from "lucide-react";

import "./DashboardStats.css";

function DashboardStats({
  member,
  statistics,
  completion,
}) {
  if (!member) return null;

  const profileCompletion =
    completion?.profile ??
    statistics?.profileCompletion ??
    0;

  const cards = [
    {
      title: "Member Number",
      value: member.memberNumber || "Not Assigned",
      icon: <CreditCard size={24} />,
      color: "blue",
    },
    {
      title: "Membership Status",
      value: member.membershipStatus || "Pending",
      icon: <ShieldCheck size={24} />,
      color:
        member.membershipStatus === "active"
          ? "green"
          : "orange",
    },
    {
      title: "County",
      value: member.county || "Not Set",
      icon: <MapPin size={24} />,
      color: "teal",
    },
    {
      title: "Profile Completion",
      value: `${profileCompletion}%`,
      icon: <UserRoundCheck size={24} />,
      color: "purple",
    },
    {
      title: "Successful Payments",
      value: statistics?.totalPayments ?? 0,
      icon: <Wallet size={24} />,
      color: "yellow",
    },
    {
      title: "Event Registrations",
      value: statistics?.totalRegistrations ?? 0,
      icon: <CalendarDays size={24} />,
      color: "red",
    },
  ];

  return (
    <section className="dashboard-stats">
      {cards.map((card) => (
        <div
          key={card.title}
          className={`stat-card ${card.color}`}
        >
          <div className="stat-icon">
            {card.icon}
          </div>

          <div className="stat-content">
            <span className="stat-title">
              {card.title}
            </span>

            <h3 className="stat-value">
              {card.value}
            </h3>
          </div>
        </div>
      ))}
    </section>
  );
}

export default DashboardStats;
