
import React from "react";
import {
  Network,
  Users,
  ClipboardList,
  CalendarDays,
  FileText,
  BarChart3,
  ArrowRight,
} from "lucide-react";

import "./LeadershipCommittees.css";

function LeadershipCommittees() {
  const features = [
    {
      icon: <Network />,
      title: "Committee Management",
      description:
        "Establish, organise and oversee official JVP leadership committees across the Coast region.",
    },
    {
      icon: <Users />,
      title: "Membership & Appointments",
      description:
        "Manage committee chairpersons, secretaries, members and their official appointments.",
    },
    {
      icon: <ClipboardList />,
      title: "Work Plans & Activities",
      description:
        "Coordinate committee responsibilities, work plans, assignments and deliverables.",
    },
    {
      icon: <CalendarDays />,
      title: "Meetings & Resolutions",
      description:
        "Organise committee meetings, maintain attendance records and document resolutions.",
    },
    {
      icon: <FileText />,
      title: "Reports & Documentation",
      description:
        "Maintain terms of reference, official documents, progress reports and recommendations.",
    },
    {
      icon: <BarChart3 />,
      title: "Performance Monitoring",
      description:
        "Track committee activities, evaluate progress and strengthen institutional accountability.",
    },
  ];

  return (
    <div className="leadership-section leadership-committees-page">
      <div className="leadership-committees-header">
        <div>
          <span className="leadership-committees-eyebrow">
            LEADERSHIP GOVERNANCE
          </span>

          <h2>Leadership Committees</h2>

          <p>
            Coordinate, manage and monitor JVP committees
            through a centralised leadership management
            platform.
          </p>
        </div>

        <div className="leadership-committees-header-icon">
          <Network size={38} />
        </div>
      </div>

      <div className="leadership-committees-notice">
        <div className="leadership-committees-notice-icon">
          <ClipboardList size={22} />
        </div>

        <div>
          <h3>Committee Management Centre</h3>

          <p>
            The committee management module is being
            prepared to support the establishment,
            coordination and oversight of JVP leadership
            committees at regional and county levels.
          </p>
        </div>
      </div>

      <div className="leadership-committees-section-heading">
        <h3>What this module will offer</h3>

        <p>
          Key tools for effective committee coordination
          and institutional accountability.
        </p>
      </div>

      <div className="leadership-committees-grid">
        {features.map((feature) => (
          <div
            className="leadership-committees-card"
            key={feature.title}
          >
            <div className="leadership-committees-card-icon">
              {feature.icon}
            </div>

            <h4>{feature.title}</h4>

            <p>{feature.description}</p>
          </div>
        ))}
      </div>

      <div className="leadership-committees-footer">
        <div>
          <h3>Strengthening JVP Leadership Governance</h3>

          <p>
            A central platform for organised teamwork,
            effective coordination and measurable results
            across JVP leadership structures.
          </p>
        </div>

        <ArrowRight size={24} />
      </div>
    </div>
  );
}

export default LeadershipCommittees;
