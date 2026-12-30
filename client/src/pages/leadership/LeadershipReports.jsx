
import React from "react";

import {
  FileBarChart,
  FileText,
  ClipboardCheck,
  Clock3,
  CheckCircle2,
  BarChart3,
  Building2,
  CalendarDays,
  Wallet,
  FolderOpen,
  ArrowRight,
  ShieldCheck,
  Users,
} from "lucide-react";

import "./LeadershipReports.css";

function LeadershipReports() {
  const overview = [
    {
      icon: <FileText />,
      value: "—",
      label: "Total Reports",
      description: "All submitted reports",
      className: "total",
    },
    {
      icon: <Clock3 />,
      value: "—",
      label: "Pending Review",
      description: "Awaiting assessment",
      className: "pending",
    },
    {
      icon: <CheckCircle2 />,
      value: "—",
      label: "Approved Reports",
      description: "Reviewed and approved",
      className: "approved",
    },
    {
      icon: <BarChart3 />,
      value: "—",
      label: "Reporting Progress",
      description: "Overall reporting status",
      className: "progress",
    },
  ];

  const services = [
    {
      icon: <FileText />,
      title: "Submit a Report",
      description:
        "Prepare and submit official leadership reports using standard JVP reporting formats.",
    },
    {
      icon: <FolderOpen />,
      title: "My Reports",
      description:
        "View your submitted reports, track their review status and access previous submissions.",
    },
    {
      icon: <ClipboardCheck />,
      title: "Reports for Review",
      description:
        "Review, assess and provide feedback on reports submitted within your authorised jurisdiction.",
    },
    {
      icon: <FileBarChart />,
      title: "Reporting Templates",
      description:
        "Access standard reporting templates and guidelines for consistent institutional reporting.",
    },
    {
      icon: <BarChart3 />,
      title: "Reporting Analytics",
      description:
        "Monitor reporting performance, submission trends and leadership accountability.",
    },
    {
      icon: <ShieldCheck />,
      title: "Reports & Accountability",
      description:
        "Support transparency, documentation and responsible implementation of JVP activities.",
    },
  ];

  const categories = [
    {
      icon: <Users />,
      title: "Leadership Activity Reports",
      description:
        "Leadership activities, engagements, responsibilities and achievements.",
    },
    {
      icon: <Building2 />,
      title: "County Progress Reports",
      description:
        "County leadership activities, progress updates and emerging challenges.",
    },
    {
      icon: <CalendarDays />,
      title: "Meetings & Resolutions",
      description:
        "Meeting proceedings, attendance, resolutions and implementation updates.",
    },
    {
      icon: <FileBarChart />,
      title: "Programme Reports",
      description:
        "Updates on programme implementation, outcomes and community impact.",
    },
    {
      icon: <Wallet />,
      title: "Financial & Resource Reports",
      description:
        "Approved financial reporting, resource utilisation and accountability.",
    },
    {
      icon: <FileText />,
      title: "Special Reports",
      description:
        "Special assignments, assessments, recommendations and other official reports.",
    },
  ];

  return (
    <div className="leadership-section leadership-reports-page">

      {/* PAGE HEADER */}
      <div className="leadership-reports-hero">
        <div className="leadership-reports-hero-content">
          <span className="leadership-reports-eyebrow">
            LEADERSHIP ACCOUNTABILITY
          </span>

          <h2>Leadership Reports</h2>

          <p>
            A central reporting and accountability centre
            for tracking leadership activities, institutional
            progress and the implementation of JVP programmes.
          </p>

          <div className="leadership-reports-hero-tags">
            <span>
              <FileText size={14} />
              Official Reporting
            </span>

            <span>
              <ShieldCheck size={14} />
              Accountability
            </span>
          </div>
        </div>

        <div className="leadership-reports-hero-icon">
          <FileBarChart size={43} />
        </div>
      </div>

      {/* DEVELOPMENT NOTICE */}
      <div className="leadership-reports-notice">
        <div className="leadership-reports-notice-icon">
          <ClipboardCheck size={22} />
        </div>

        <div>
          <h3>Leadership Reporting Centre</h3>

          <p>
            The JVP leadership reporting system is being
            prepared to support structured submissions,
            review workflows, institutional documentation
            and performance monitoring.
          </p>
        </div>
      </div>

      {/* OVERVIEW */}
      <div className="leadership-reports-section-heading">
        <div>
          <h3>Reporting Overview</h3>
          <p>
            Key indicators that will help monitor reporting
            activities across JVP leadership structures.
          </p>
        </div>
      </div>

      <div className="leadership-reports-overview-grid">
        {overview.map((item) => (
          <div
            className={`leadership-reports-stat-card ${item.className}`}
            key={item.label}
          >
            <div className="leadership-reports-stat-top">
              <div className="leadership-reports-stat-icon">
                {item.icon}
              </div>

              <span className="leadership-reports-stat-value">
                {item.value}
              </span>
            </div>

            <h4>{item.label}</h4>

            <p>{item.description}</p>
          </div>
        ))}
      </div>

      {/* REPORTING SERVICES */}
      <div className="leadership-reports-section-heading">
        <div>
          <h3>Reporting Services</h3>
          <p>
            Tools for preparing, submitting, reviewing
            and monitoring leadership reports.
          </p>
        </div>
      </div>

      <div className="leadership-reports-services-grid">
        {services.map((service) => (
          <div
            className="leadership-reports-service-card"
            key={service.title}
          >
            <div className="leadership-reports-service-icon">
              {service.icon}
            </div>

            <h4>{service.title}</h4>

            <p>{service.description}</p>

            <span className="leadership-reports-coming-soon">
              Coming soon
            </span>
          </div>
        ))}
      </div>

      {/* REPORT CATEGORIES */}
      <div className="leadership-reports-section-heading">
        <div>
          <h3>Report Categories</h3>
          <p>
            The types of official reports that the system
            will support.
          </p>
        </div>
      </div>

      <div className="leadership-reports-categories-grid">
        {categories.map((category) => (
          <div
            className="leadership-reports-category-card"
            key={category.title}
          >
            <div className="leadership-reports-category-icon">
              {category.icon}
            </div>

            <div>
              <h4>{category.title}</h4>
              <p>{category.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* FOOTER */}
      <div className="leadership-reports-footer">
        <div className="leadership-reports-footer-icon">
          <ShieldCheck size={25} />
        </div>

        <div>
          <h3>Accountability Through Effective Reporting</h3>

          <p>
            Strengthening transparency, coordination and
            measurable performance across JVP leadership
            structures.
          </p>
        </div>

        <ArrowRight size={23} className="leadership-reports-footer-arrow" />
      </div>

    </div>
  );
}

export default LeadershipReports;
