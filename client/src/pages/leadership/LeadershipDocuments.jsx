
import React from "react";

import {
  FolderOpen,
  FileText,
  ShieldCheck,
  Clock3,
  CheckCircle2,
  Search,
  UploadCloud,
  Download,
  FileCheck2,
  History,
  Archive,
  BookOpen,
  Users,
  CalendarDays,
  Landmark,
  BriefcaseBusiness,
  GraduationCap,
  FileSpreadsheet,
  ArrowRight,
} from "lucide-react";

import "./LeadershipDocuments.css";

function LeadershipDocuments() {
  const overview = [
    {
      icon: <FolderOpen />,
      value: "—",
      label: "Total Documents",
      description: "Documents in the repository",
      className: "total",
    },
    {
      icon: <FileCheck2 />,
      value: "—",
      label: "Approved Documents",
      description: "Official approved records",
      className: "approved",
    },
    {
      icon: <Clock3 />,
      value: "—",
      label: "Pending Approval",
      description: "Awaiting authorised review",
      className: "pending",
    },
    {
      icon: <History />,
      value: "—",
      label: "Recently Updated",
      description: "Recently modified records",
      className: "updated",
    },
  ];

  const services = [
    {
      icon: <Search />,
      title: "Browse Documents",
      description:
        "Explore official JVP documents through organised categories and searchable records.",
    },
    {
      icon: <UploadCloud />,
      title: "Upload Documents",
      description:
        "Submit authorised documents and institutional records to the leadership repository.",
    },
    {
      icon: <Download />,
      title: "Shared Documents",
      description:
        "Access and download documents shared with your leadership office or jurisdiction.",
    },
    {
      icon: <FileCheck2 />,
      title: "Document Approvals",
      description:
        "Review, verify and approve documents according to your leadership permissions.",
    },
    {
      icon: <History />,
      title: "Version History",
      description:
        "Track document revisions and maintain an organised history of official records.",
    },
    {
      icon: <Archive />,
      title: "Document Archive",
      description:
        "Preserve historical documents and access superseded institutional records.",
    },
  ];

  const categories = [
    {
      icon: <Landmark />,
      title: "Governance & Constitution",
      description:
        "Constitution, policies, regulations and governance frameworks.",
    },
    {
      icon: <Users />,
      title: "Leadership & Appointments",
      description:
        "Appointment letters, leadership mandates and official records.",
    },
    {
      icon: <CalendarDays />,
      title: "Meetings & Minutes",
      description:
        "Agendas, minutes, attendance records and resolutions.",
    },
    {
      icon: <FileText />,
      title: "Official Correspondence",
      description:
        "Circulars, memoranda, official letters and notices.",
    },
    {
      icon: <BriefcaseBusiness />,
      title: "Strategic Plans & Programmes",
      description:
        "Strategic plans, programme frameworks and project documents.",
    },
    {
      icon: <FileSpreadsheet />,
      title: "Finance & Administration",
      description:
        "Approved budgets, financial guidelines and administrative records.",
    },
    {
      icon: <GraduationCap />,
      title: "Training & Resources",
      description:
        "Leadership manuals, training materials and reference documents.",
    },
    {
      icon: <BookOpen />,
      title: "Forms & Templates",
      description:
        "Official JVP forms, reporting templates and document formats.",
    },
  ];

  return (
    <div className="leadership-section leadership-documents-page">

      {/* HERO HEADER */}
      <div className="leadership-documents-hero">
        <div className="leadership-documents-hero-content">
          <span className="leadership-documents-eyebrow">
            INSTITUTIONAL KNOWLEDGE & RECORDS
          </span>

          <h2>Leadership Documents</h2>

          <p>
            The central repository for managing, organising
            and accessing official JVP leadership documents,
            governance records and institutional resources.
          </p>

          <div className="leadership-documents-hero-tags">
            <span>
              <ShieldCheck size={14} />
              Official Records
            </span>

            <span>
              <FolderOpen size={14} />
              Document Repository
            </span>
          </div>
        </div>

        <div className="leadership-documents-hero-icon">
          <FolderOpen size={43} />
        </div>
      </div>

      {/* DEVELOPMENT NOTICE */}
      <div className="leadership-documents-notice">
        <div className="leadership-documents-notice-icon">
          <FileCheck2 size={22} />
        </div>

        <div>
          <h3>Leadership Document Management Centre</h3>

          <p>
            The JVP document management system is being
            prepared to provide secure document storage,
            controlled sharing, approval workflows and
            reliable institutional record keeping.
          </p>
        </div>
      </div>

      {/* DOCUMENT OVERVIEW */}
      <div className="leadership-documents-section-heading">
        <div>
          <h3>Document Overview</h3>

          <p>
            Key indicators for monitoring the JVP leadership
            document repository.
          </p>
        </div>
      </div>

      <div className="leadership-documents-overview-grid">
        {overview.map((item) => (
          <div
            className={`leadership-documents-stat-card ${item.className}`}
            key={item.label}
          >
            <div className="leadership-documents-stat-top">
              <div className="leadership-documents-stat-icon">
                {item.icon}
              </div>

              <span className="leadership-documents-stat-value">
                {item.value}
              </span>
            </div>

            <h4>{item.label}</h4>

            <p>{item.description}</p>
          </div>
        ))}
      </div>

      {/* DOCUMENT SERVICES */}
      <div className="leadership-documents-section-heading">
        <div>
          <h3>Document Management Services</h3>

          <p>
            Tools for managing the full lifecycle of official
            leadership documents.
          </p>
        </div>
      </div>

      <div className="leadership-documents-services-grid">
        {services.map((service) => (
          <div
            className="leadership-documents-service-card"
            key={service.title}
          >
            <div className="leadership-documents-service-icon">
              {service.icon}
            </div>

            <h4>{service.title}</h4>

            <p>{service.description}</p>

            <span className="leadership-documents-coming-soon">
              Coming soon
            </span>
          </div>
        ))}
      </div>

      {/* DOCUMENT CATEGORIES */}
      <div className="leadership-documents-section-heading">
        <div>
          <h3>Document Categories</h3>

          <p>
            Official records and resources organised by
            institutional function.
          </p>
        </div>
      </div>

      <div className="leadership-documents-categories-grid">
        {categories.map((category) => (
          <div
            className="leadership-documents-category-card"
            key={category.title}
          >
            <div className="leadership-documents-category-icon">
              {category.icon}
            </div>

            <div>
              <h4>{category.title}</h4>

              <p>{category.description}</p>
            </div>
          </div>
        ))}
      </div>

      {/* SECURITY AND GOVERNANCE */}
      <div className="leadership-documents-security">
        <div className="leadership-documents-security-icon">
          <ShieldCheck size={25} />
        </div>

        <div>
          <h3>Secure & Controlled Document Access</h3>

          <p>
            Official JVP records should be accessible only
            to authorised leadership officials, with
            appropriate permissions for viewing, uploading,
            editing, approving and downloading documents.
          </p>
        </div>

        <ArrowRight
          size={23}
          className="leadership-documents-security-arrow"
        />
      </div>

      {/* FOOTER */}
      <div className="leadership-documents-footer">
        <h3>Preserving JVP Institutional Knowledge</h3>

        <p>
          Building a reliable institutional memory through
          organised records, secure document management
          and accessible leadership resources.
        </p>
      </div>

    </div>
  );
}

export default LeadershipDocuments;
