
import React from "react";

import {
  Activity,
  Users,
  UserCheck,
  UserMinus,
  Network,
  MapPinned,
  Building2,
  BarChart3,
  PieChart,
  ClipboardList,
  CalendarDays,
  FileBarChart,
  TrendingUp,
  Target,
  CheckCircle2,
  Clock3,
  ShieldCheck,
  ArrowRight,
  ChartNoAxesCombined,
} from "lucide-react";

import "./LeadershipAnalytics.css";

function LeadershipAnalytics() {
  const overview = [
    {
      icon: <Users />,
      value: "—",
      label: "Total Leaders",
      description: "Across JVP leadership structures",
      className: "leaders",
    },
    {
      icon: <UserCheck />,
      value: "—",
      label: "Active Leaders",
      description: "Currently serving leadership",
      className: "active",
    },
    {
      icon: <UserMinus />,
      value: "—",
      label: "Vacant Positions",
      description: "Leadership offices to be filled",
      className: "vacant",
    },
    {
      icon: <Clock3 />,
      value: "—",
      label: "Pending Appointments",
      description: "Awaiting appointment processing",
      className: "pending",
    },
  ];

  const performanceAreas = [
    {
      icon: <ClipboardList />,
      title: "Committee Performance",
      description:
        "Monitor committee activity, work-plan implementation, meetings and outstanding assignments.",
      metrics: [
        "Active committees",
        "Completed activities",
        "Outstanding tasks",
      ],
    },
    {
      icon: <FileBarChart />,
      title: "Reporting Performance",
      description:
        "Evaluate reporting compliance and monitor the submission and approval of leadership reports.",
      metrics: [
        "Reports submitted",
        "Reports approved",
        "Reporting compliance",
      ],
    },
    {
      icon: <CalendarDays />,
      title: "Meetings & Engagement",
      description:
        "Understand leadership participation, meeting attendance and the implementation of resolutions.",
      metrics: [
        "Meetings conducted",
        "Attendance rate",
        "Action points completed",
      ],
    },
    {
      icon: <Target />,
      title: "Programme Performance",
      description:
        "Monitor programme implementation, institutional activities and progress towards organisational objectives.",
      metrics: [
        "Programmes tracked",
        "Activities completed",
        "Implementation progress",
      ],
    },
  ];

  const counties = [
    "Mombasa",
    "Kwale",
    "Kilifi",
    "Tana River",
    "Lamu",
    "Taita Taveta",
  ];

  const structureLevels = [
    "Regional Cabinet",
    "Regional Youth Assembly",
    "Council of Governors",
    "County Cabinets",
    "County Youth Assemblies",
  ];

  return (
    <div className="leadership-section leadership-analytics-page">

      {/* HERO */}
      <div className="leadership-analytics-hero">
        <div className="leadership-analytics-hero-content">
          <span className="leadership-analytics-eyebrow">
            LEADERSHIP INTELLIGENCE
          </span>

          <h2>Leadership Analytics</h2>

          <p>
            Monitor leadership performance, evaluate
            institutional progress and gain insights into
            JVP leadership structures across the Coast region.
          </p>

          <div className="leadership-analytics-hero-tags">
            <span>
              <ChartNoAxesCombined size={14} />
              Performance Insights
            </span>

            <span>
              <ShieldCheck size={14} />
              Institutional Oversight
            </span>
          </div>
        </div>

        <div className="leadership-analytics-hero-icon">
          <BarChart3 size={43} />
        </div>
      </div>

      {/* DEVELOPMENT NOTICE */}
      <div className="leadership-analytics-notice">
        <div className="leadership-analytics-notice-icon">
          <Activity size={22} />
        </div>

        <div>
          <h3>Leadership Intelligence Centre</h3>

          <p>
            The analytics dashboard is being prepared to
            consolidate leadership records, county performance,
            committee activities, reporting compliance and
            institutional progress into one central platform.
          </p>
        </div>
      </div>

      {/* OVERVIEW */}
      <div className="leadership-analytics-section-heading">
        <div>
          <h3>Leadership Overview</h3>

          <p>
            Key indicators of the JVP leadership establishment.
          </p>
        </div>
      </div>

      <div className="leadership-analytics-overview-grid">
        {overview.map((item) => (
          <div
            className={`leadership-analytics-stat-card ${item.className}`}
            key={item.label}
          >
            <div className="leadership-analytics-stat-top">
              <div className="leadership-analytics-stat-icon">
                {item.icon}
              </div>

              <span className="leadership-analytics-stat-value">
                {item.value}
              </span>
            </div>

            <h4>{item.label}</h4>

            <p>{item.description}</p>
          </div>
        ))}
      </div>

      {/* LEADERSHIP STRUCTURE */}
      <div className="leadership-analytics-section-heading">
        <div>
          <h3>Leadership Structure Analytics</h3>

          <p>
            Future analysis of leadership representation
            across JVP governance structures.
          </p>
        </div>
      </div>

      <div className="leadership-analytics-structure-panel">
        <div className="leadership-analytics-panel-header">
          <div className="leadership-analytics-panel-title">
            <div className="leadership-analytics-panel-icon">
              <Network size={20} />
            </div>

            <div>
              <h4>Leadership Composition</h4>
              <p>Distribution of leadership offices by structure</p>
            </div>
          </div>

          <span className="leadership-analytics-status">
            Coming soon
          </span>
        </div>

        <div className="leadership-analytics-structure-list">
          {structureLevels.map((level, index) => (
            <div
              className="leadership-analytics-structure-item"
              key={level}
            >
              <span className="leadership-analytics-structure-number">
                {String(index + 1).padStart(2, "0")}
              </span>

              <span className="leadership-analytics-structure-name">
                {level}
              </span>

              <span className="leadership-analytics-structure-value">
                —
              </span>
            </div>
          ))}
        </div>

        <div className="leadership-analytics-panel-footer">
          <PieChart size={16} />

          <span>
            Leadership distribution visualisations will
            appear when live records are connected.
          </span>
        </div>
      </div>

      {/* COUNTY PERFORMANCE */}
      <div className="leadership-analytics-section-heading">
        <div>
          <h3>County Performance Overview</h3>

          <p>
            Compare leadership activity and institutional
            progress across the six JVP Coast counties.
          </p>
        </div>
      </div>

      <div className="leadership-analytics-county-panel">
        <div className="leadership-analytics-panel-header">
          <div className="leadership-analytics-panel-title">
            <div className="leadership-analytics-panel-icon">
              <MapPinned size={20} />
            </div>

            <div>
              <h4>County Performance Monitoring</h4>
              <p>County-level institutional indicators</p>
            </div>
          </div>

          <span className="leadership-analytics-status">
            Coming soon
          </span>
        </div>

        <div className="leadership-analytics-county-grid">
          {counties.map((county) => (
            <div
              className="leadership-analytics-county-card"
              key={county}
            >
              <div className="leadership-analytics-county-heading">
                <Building2 size={17} />

                <h4>{county}</h4>
              </div>

              <div className="leadership-analytics-county-metric">
                <span>Leadership activity</span>
                <strong>—</strong>
              </div>

              <div className="leadership-analytics-county-metric">
                <span>Reporting progress</span>
                <strong>—</strong>
              </div>

              <div className="leadership-analytics-county-metric">
                <span>Meetings & engagement</span>
                <strong>—</strong>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* PERFORMANCE AREAS */}
      <div className="leadership-analytics-section-heading">
        <div>
          <h3>Institutional Performance</h3>

          <p>
            Core areas that will contribute to JVP leadership
            performance assessment.
          </p>
        </div>
      </div>

      <div className="leadership-analytics-performance-grid">
        {performanceAreas.map((area) => (
          <div
            className="leadership-analytics-performance-card"
            key={area.title}
          >
            <div className="leadership-analytics-performance-icon">
              {area.icon}
            </div>

            <h4>{area.title}</h4>

            <p>{area.description}</p>

            <div className="leadership-analytics-metric-list">
              {area.metrics.map((metric) => (
                <div key={metric}>
                  <CheckCircle2 size={14} />
                  <span>{metric}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>

      {/* ANALYTICS NOTICE */}
      <div className="leadership-analytics-insight-banner">
        <div className="leadership-analytics-insight-icon">
          <TrendingUp size={24} />
        </div>

        <div>
          <h3>From Leadership Data to Institutional Progress</h3>

          <p>
            The future analytics system will turn JVP leadership
            records and activities into meaningful insights
            for better planning, coordination and accountability.
          </p>
        </div>

        <ArrowRight
          size={23}
          className="leadership-analytics-insight-arrow"
        />
      </div>

      {/* FOOTER */}
      <div className="leadership-analytics-footer">
        <h3>Measuring Progress. Strengthening Leadership.</h3>

        <p>
          Supporting evidence-based decisions, effective
          governance and measurable institutional performance
          throughout JVP.
        </p>
      </div>

    </div>
  );
}

export default LeadershipAnalytics;
