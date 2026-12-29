
import { useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import QRCode from "react-qr-code";
import {
  Download,
  Printer,
  Award,
  RefreshCw,
} from "lucide-react";

import leadershipCardService from "../../services/leadershipCard.service";

import logo from "../../assets/images/jvp-logo.png";
import watermark from "../../assets/images/certificate.png";
import signature from "../../assets/images/signature.png";

import "./styles/leadership-certificate.css";

/* ==========================================================
   HELPERS
========================================================== */

function formatDate(value) {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "Not specified";
  }

  return date.toLocaleDateString("en-KE", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

function formatLabel(value) {
  if (!value || typeof value !== "string") {
    return "";
  }

  return value
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function getAppointmentVerb(appointmentType) {
  const value = String(appointmentType || "").toLowerCase();

  if (value.includes("elect")) return "elected";
  if (value.includes("nomin")) return "nominated";

  return "appointed";
}

/* ==========================================================
   LEADERSHIP JURISDICTION
========================================================== */

function getLeadershipJurisdiction(leader) {
  const level = String(
    leader.level ||
    leader.scope ||
    leader.category ||
    leader.department ||
    ""
  ).toLowerCase();

  const county = leader.county;
  const constituency = leader.constituency;
  const ward = leader.ward;

  if (level.includes("regional") || level.includes("region")) {
    return leader.region || "Coast Region";
  }

  if (level.includes("ward")) {
    return [
      ward ? `${ward} Ward` : "",
      constituency ? `${constituency} Constituency` : "",
      county ? `${county} County` : "",
    ]
      .filter(Boolean)
      .join(", ");
  }

  if (level.includes("constituency")) {
    return [
      constituency ? `${constituency} Constituency` : "",
      county ? `${county} County` : "",
    ]
      .filter(Boolean)
      .join(", ");
  }

  if (level.includes("county")) {
    return county ? `${county} County` : "";
  }

  // Fallback: use the most specific available jurisdiction.
  return [
    ward ? `${ward} Ward` : "",
    constituency ? `${constituency} Constituency` : "",
    county ? `${county} County` : "",
    leader.region || "",
  ]
    .filter(Boolean)
    .join(", ");
}

/* ==========================================================
   LEADERSHIP CERTIFICATE
========================================================== */

function LeadershipCertificatePage() {
  const [leader, setLeader] = useState(null);
  const [card, setCard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [downloading, setDownloading] = useState(false);

  const certificateRef = useRef(null);

  /* ========================================================
     LOAD LEADERSHIP CERTIFICATE DATA
  ======================================================== */

  const loadCertificate = async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await leadershipCardService.getMyLeadershipCard();

      const data = response?.data;

      if (!data?.leader || !data?.card) {
        throw new Error(
          "Your leadership certificate information is incomplete."
        );
      }

      setLeader(data.leader);
      setCard(data.card);
    } catch (err) {
      console.error(
        "Leadership certificate loading failed:",
        err
      );

      setError(
        err.response?.data?.message ||
        err.message ||
        "Unable to load your leadership certificate."
      );
    } finally {
      setLoading(false);
    }
  };

/* ========================================================
   INITIAL LOAD
======================================================== */

useEffect(() => {
  loadCertificate();
}, []);

  /* ========================================================
     LEADER DETAILS
  ======================================================== */

  const fullName = leader?.fullName || "JVP Leader";

  const position =
    leader?.officeDisplayTitle ||
    leader?.position ||
    "JVP Leadership Position";

  const appointmentType = formatLabel(
    leader?.appointmentType
  );

  const appointmentVerb = getAppointmentVerb(
    leader?.appointmentType
  );

  const jurisdiction = getLeadershipJurisdiction(
    leader || {}
  );

  const appointmentDate =
    leader?.appointmentDate ||
    leader?.electionDate ||
    leader?.nominationDate ||
    leader?.termStart;

  const formattedAppointmentDate = formatDate(
    appointmentDate
  );

  const formattedIssueDate = formatDate(
    card?.issuedAt || new Date()
  );

  const memberNumber =
    leader?.memberNumber || "Not assigned";

  const verificationUrl =
    card?.verificationUrl ||
    (card?.verificationCode
      ? `${window.location.origin}/leadership-card/verify/${encodeURIComponent(
          card.verificationCode
        )}`
      : "");

  const verificationCode =
    card?.verificationCode || "";

  /* ========================================================
     DOWNLOAD CERTIFICATE
  ======================================================== */

  const handleDownload = async () => {
    if (!certificateRef.current || downloading) return;

    try {
      setDownloading(true);

      if (document.fonts?.ready) {
        await document.fonts.ready;
      }

      const canvas = await html2canvas(
        certificateRef.current,
        {
          scale: 3,
          useCORS: true,
          backgroundColor: "#ffffff",
          logging: false,
        }
      );

      const image = canvas.toDataURL("image/png");

      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      pdf.addImage(
        image,
        "PNG",
        0,
        0,
        297,
        210
      );

      const safeName = String(fullName)
        .replace(/[^a-z0-9-_]/gi, "-")
        .replace(/-+/g, "-");

      pdf.save(
        `${safeName}-JVP-Leadership-Certificate.pdf`
      );
    } catch (err) {
      console.error(
        "Leadership certificate download failed:",
        err
      );

      window.alert(
        "Unable to download the certificate. Please try again."
      );
    } finally {
      setDownloading(false);
    }
  };

  /* ========================================================
     PRINT CERTIFICATE
  ======================================================== */

  const handlePrint = () => {
    window.print();
  };

  /* ========================================================
     LOADING STATE
  ======================================================== */

  if (loading) {
    return (
      <div className="leadership-certificate-state">
        <RefreshCw
          className="leadership-certificate-loading-icon"
          size={25}
        />

        <p>
          Loading your leadership certificate...
        </p>
      </div>
    );
  }

  /* ========================================================
     ERROR STATE
  ======================================================== */

  if (error || !leader || !card) {
    return (
      <div className="leadership-certificate-state">
        <Award size={35} />

        <h2>
          Leadership Certificate Unavailable
        </h2>

        <p>
          {error ||
            "Your leadership certificate information could not be loaded."}
        </p>

        <button
          type="button"
          className="leadership-certificate-action"
          onClick={loadCertificate}
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  /* ========================================================
     CERTIFICATE PAGE
  ======================================================== */

  return (
    <main className="leadership-certificate-page">

      {/* PAGE HEADING */}

      <div className="leadership-certificate-heading">
        <div>
          <span className="leadership-certificate-eyebrow">
            LEADERSHIP DOCUMENT
          </span>

          <h1>
            Leadership Certificate
          </h1>

          <p>
            Your official recognition of leadership in
            Jumuiya ya Vijana wa Pwani.
          </p>
        </div>

        <div className="leadership-certificate-actions">
          <button
            type="button"
            className="leadership-certificate-action"
            onClick={handlePrint}
          >
            <Printer size={17} />
            Print
          </button>

          <button
            type="button"
            className="leadership-certificate-action leadership-certificate-download"
            onClick={handleDownload}
            disabled={downloading}
          >
            <Download size={17} />

            {downloading
              ? "Preparing PDF..."
              : "Download PDF"}
          </button>
        </div>
      </div>

      {/* CERTIFICATE PREVIEW */}

      <div className="leadership-certificate-preview">

        <article
          className="leadership-certificate"
          ref={certificateRef}
        >
          <div className="leadership-certificate-top-band" />

          <div className="leadership-certificate-bottom-band" />

          <div className="leadership-certificate-inner-border" />

          {/* WATERMARK */}

          <img
            src={watermark}
            alt=""
            className="leadership-certificate-watermark"
          />

          <div className="leadership-certificate-content">

            {/* HEADER */}

            <header className="leadership-certificate-header">
              <img
                src={logo}
                alt="JVP Logo"
                className="leadership-certificate-logo"
              />

              <h2>
                Jumuiya ya Vijana wa Pwani
              </h2>

              <div className="leadership-certificate-header-rule">
                <span />
              </div>
            </header>

            {/* TITLE */}

            <section className="leadership-certificate-title">
              <h1>CERTIFICATE</h1>

              <h3>OF LEADERSHIP</h3>

              <p>
                This is proudly presented to
              </p>
            </section>

            {/* LEADER NAME */}

            <section className="leadership-certificate-name">
              <h2>{fullName}</h2>

              <div className="leadership-certificate-name-line" />
            </section>

            {/* CERTIFICATE DESCRIPTION */}

            <section className="leadership-certificate-description">
              <p>
                has been duly{" "}
                <strong>{appointmentVerb}</strong> as the{" "}
                <strong>{position}</strong> of{" "}
                <strong>
                  Jumuiya ya Vijana wa Pwani
                </strong>
                , representing{" "}
                <strong>
                  {jurisdiction || "the Coast Region"}
                </strong>
                . This certificate confirms membership
                number:{" "}
                <strong>{memberNumber} </strong>, held
                since{" "}
                <strong>
                  {formattedAppointmentDate}
                </strong>
                , and the bearer's place in building a
                better Coast Region through youth leadership.
              </p>
            </section>

            {/* FOOTER */}

            <footer className="leadership-certificate-footer">

              {/* SIGNATURE */}

              <div className="leadership-certificate-signature">
                <div className="leadership-certificate-signature-area">
                  <img
                    src={signature}
                    alt="President's signature"
                  />
                </div>

                <div className="leadership-certificate-footer-line" />

                <strong>President</strong>

                <span>
                  Jumuiya ya Vijana wa Pwani
                </span>
              </div>

              {/* QR VERIFICATION */}

              <div className="leadership-certificate-qr">
                {verificationUrl ? (
                  <QRCode
                    value={verificationUrl}
                    size={76}
                    level="M"
                    bgColor="#ffffff"
                    fgColor="#032F5E"
                  />
                ) : (
                  <div className="leadership-certificate-qr-placeholder">
                    QR unavailable
                  </div>
                )}

                <span>
                  Scan to verify leadership
                </span>

                {verificationCode && (
                  <small>
                    {verificationCode}
                  </small>
                )}
              </div>

              {/* DATE OF ISSUE */}

              <div className="leadership-certificate-date">
                <div className="leadership-certificate-date-value">
                  {formattedIssueDate}
                </div>

                <div className="leadership-certificate-footer-line" />

                <strong>Date of Issue</strong>
              </div>

            </footer>
          </div>
        </article>
      </div>
    </main>
  );
}

export default LeadershipCertificatePage;
