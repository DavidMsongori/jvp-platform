
import React from "react";
import {
  Settings2,
  UserRound,
  Bell,
  ShieldCheck,
  Landmark,
  LockKeyhole,
  SlidersHorizontal,
  Info,
  ArrowRight,
  CheckCircle2,
  Construction,
} from "lucide-react";

import "./LeadershipSettings.css";

const settingsSections = [
  {
    title: "Personal Preferences",
    description:
      "Manage your profile visibility, language, display preferences and personal workspace experience.",
    icon: UserRound,
    status: "Planned",
  },
  {
    title: "Notifications & Communications",
    description:
      "Configure preferences for announcements, meetings, reminders and leadership communications.",
    icon: Bell,
    status: "Planned",
  },
  {
    title: "Privacy & Security",
    description:
      "Access account protection, password management, active sessions and security preferences.",
    icon: ShieldCheck,
    status: "Planned",
  },
  {
    title: "Governance & Reporting",
    description:
      "Manage reporting preferences, meeting reminders and leadership workflow configurations.",
    icon: Landmark,
    status: "Planned",
  },
  {
    title: "Access & Permissions",
    description:
      "Review leadership roles, workspace access, permissions and reporting visibility.",
    icon: LockKeyhole,
    status: "Restricted",
  },
  {
    title: "Workspace Preferences",
    description:
      "Configure dashboard preferences, default filters and other workspace settings.",
    icon: SlidersHorizontal,
    status: "Planned",
  },
];

function LeadershipSettings() {
  return (
    <div className="leadership-settings-page">

      {/* PAGE HEADER */}
      <section className="leadership-settings-hero">
        <div className="leadership-settings-hero-content">
          <div className="leadership-settings-eyebrow">
            <Settings2 size={15} />
            LEADERSHIP WORKSPACE
          </div>

          <h1>Leadership Settings</h1>

          <p>
            Manage your leadership workspace preferences,
            account settings and institutional configuration
            from one central location.
          </p>

          <div className="leadership-settings-hero-note">
            <ShieldCheck size={16} />
            Secure and permission-based workspace management
          </div>
        </div>

        <div className="leadership-settings-hero-icon">
          <Settings2 size={76} strokeWidth={1.2} />
        </div>
      </section>

      {/* DEVELOPMENT NOTICE */}
      <section className="leadership-settings-notice">
        <div className="leadership-settings-notice-icon">
          <Construction size={22} />
        </div>

        <div>
          <h3>Settings Centre Coming Soon</h3>
          <p>
            We are preparing a central settings centre to make
            leadership workspace management more organised,
            secure and convenient. The settings below are planned
            features and are not yet configurable.
          </p>
        </div>

        <span className="leadership-settings-status">
          In Development
        </span>
      </section>

      {/* SETTINGS INTRODUCTION */}
      <section className="leadership-settings-section-heading">
        <div>
          <span>WORKSPACE CONFIGURATION</span>
          <h2>Settings & Preferences</h2>
          <p>
            Explore the settings areas planned for the JVP
            Leadership Workspace.
          </p>
        </div>
      </section>

      {/* SETTINGS CARDS */}
      <section className="leadership-settings-grid">
        {settingsSections.map((section, index) => {
          const Icon = section.icon;

          return (
            <article
              className="leadership-settings-card"
              key={section.title}
            >
              <div className="leadership-settings-card-top">
                <div className="leadership-settings-card-icon">
                  <Icon size={23} />
                </div>

                <span
                  className={`leadership-settings-card-status ${
                    section.status === "Restricted"
                      ? "restricted"
                      : ""
                  }`}
                >
                  {section.status}
                </span>
              </div>

              <div className="leadership-settings-card-content">
                <h3>{section.title}</h3>
                <p>{section.description}</p>
              </div>

              <div className="leadership-settings-card-footer">
                <span>Settings module {String(index + 1).padStart(2, "0")}</span>
                <ArrowRight size={17} />
              </div>
            </article>
          );
        })}
      </section>

      {/* SECURITY INFORMATION */}
      <section className="leadership-settings-security">
        <div className="leadership-settings-security-icon">
          <ShieldCheck size={25} />
        </div>

        <div className="leadership-settings-security-content">
          <h3>Leadership Access & Data Protection</h3>
          <p>
            Leadership settings will follow JVP access-control
            policies. Personal preferences, leadership
            administration and institutional security settings
            will have separate permission levels.
          </p>
        </div>

        <div className="leadership-settings-security-check">
          <CheckCircle2 size={18} />
          <span>Role-based access</span>
        </div>
      </section>

      {/* PAGE FOOTER */}
      <footer className="leadership-settings-footer">
        <div className="leadership-settings-footer-brand">
          <Info size={17} />
          <span>JVP Leadership Workspace</span>
        </div>

        <p>
          Building a secure, accountable and well-organised
          leadership experience.
        </p>
      </footer>

    </div>
  );
}

export default LeadershipSettings;
