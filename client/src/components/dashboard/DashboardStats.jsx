import {
  CreditCard,
  ShieldCheck,
  MapPin,
  Wallet,
  CalendarDays,
  UserRoundCheck,
} from "lucide-react";

import "./DashboardStats.css";

function DashboardStats({ member, statistics, completion }) {
  if (!member) return null;

  const profileCompletion =
    completion?.profile ??
    statistics?.profileCompletion ??
    0;

  const membershipStatus = member.membershipStatus || "pending";

  const formatStatus = (status) =>
    String(status)
      .replace(/_/g, " ")
      .replace(/\b\w/g, (letter) => letter.toUpperCase());

  const cards = [
    {
      title: "Member Number",
      value: member.memberNumber || "Not Assigned",
      icon: CreditCard,
      color: "blue",
    },
    {
      title: "Membership Status",
      value: formatStatus(membershipStatus),
      icon: ShieldCheck,
      color: membershipStatus === "active" ? "green" : "orange",
    },
    {
      title: "County",
      value: member.county || "Not Set",
      icon: MapPin,
      color: "teal",
    },
    {
      title: "Profile Completion",
      value: `${profileCompletion}%`,
      icon: UserRoundCheck,
      color: "purple",
    },
    {
      title: "Successful Payments",
      value: statistics?.totalPayments ?? 0,
      icon: Wallet,
      color: "yellow",
    },
    {
      title: "Event Registrations",
      value: statistics?.totalRegistrations ?? 0,
      icon: CalendarDays,
      color: "red",
    },
  ];

  return (
    <section className="dashboard-stats" aria-label="Membership statistics">
      {cards.map((card) => {
        const Icon = card.icon;

        return (
          <article
            key={card.title}
            className={`stat-card ${card.color}`}
          >
            <div className="stat-card-top">
              <div className="stat-icon">
                <Icon size={21} strokeWidth={2} />
              </div>
            </div>

            <div className="stat-content">
              <span className="stat-title">{card.title}</span>
              <h3 className="stat-value" title={String(card.value)}>
                {card.value}
              </h3>
            </div>
          </article>
        );
      })}
    </section>
  );
}

export default DashboardStats;