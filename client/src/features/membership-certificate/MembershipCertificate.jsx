
import { useMemo, useRef, useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import QRCode from "react-qr-code";
import {
  Download,
  Printer,
  Award,
  RefreshCw,
} from "lucide-react";

import { useProfile } from "../../context/ProfileContext";

import logo from "../../assets/images/jvp-logo.png";
import watermark from "../../assets/images/certificate.png";
import signature from "../../assets/images/signature.png";

import "./styles/membership-certificate.css";

/* ==========================================================
   DATE FORMATTER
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

/* ==========================================================
   MEMBERSHIP CERTIFICATE
========================================================== */

function MembershipCertificate() {
  const {
    profile,
    loading,
    error,
    reloadProfile,
    fullName,
    memberNumber,
    membershipStatus,
    joinedDate,
    county,
    constituency,
    ward,
  } = useProfile();

  const certificateRef = useRef(null);

  const [downloading, setDownloading] = useState(false);

  /* ========================================================
     MEMBERSHIP ELIGIBILITY
  ======================================================== */

  const isActive =
    String(membershipStatus || "").toLowerCase() === "active";

  /* ========================================================
     MEMBER DETAILS
  ======================================================== */

  const formattedJoinedDate = useMemo(
    () => formatDate(joinedDate),
    [joinedDate]
  );

  const location = [
    county,
    constituency ? `${constituency} Constituency` : "",
    ward ? `in ${ward} Ward` : "",
  ]
    .filter(Boolean)
    .join(", ");

  const verificationUrl = memberNumber
    ? `${window.location.origin}/verify/${encodeURIComponent(
        memberNumber
      )}`
    : "";

  /* ========================================================
     DOWNLOAD CERTIFICATE
  ======================================================== */

  const handleDownload = async () => {
    if (!certificateRef.current || downloading) return;

    try {
      setDownloading(true);

      // Allow the custom certificate font to finish loading.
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

      pdf.save(
        `${memberNumber || "JVP-membership-certificate"}.pdf`
      );
    } catch (err) {
      console.error(
        "Certificate download failed:",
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
      <div className="certificate-page-state">
        <RefreshCw
          className="certificate-loading-icon"
          size={25}
        />

        <p>Loading your membership certificate...</p>
      </div>
    );
  }

  /* ========================================================
     ERROR STATE
  ======================================================== */

  if (error || !profile) {
    return (
      <div className="certificate-page-state">
        <Award size={34} />

        <h2>Unable to load your certificate</h2>

        <p>
          {error ||
            "Your membership profile could not be loaded."}
        </p>

        <button
          type="button"
          className="certificate-action-button"
          onClick={() => reloadProfile()}
        >
          <RefreshCw size={17} />
          Try Again
        </button>
      </div>
    );
  }

  /* ========================================================
     INACTIVE MEMBERSHIP
  ======================================================== */

  if (!isActive) {
    return (
      <div className="certificate-page-state">
        <div className="certificate-state-icon">
          <Award size={35} />
        </div>

        <h2>Membership Certificate Unavailable</h2>

        <p>
          Your membership certificate will become available
          once your JVP membership status is active.
        </p>

        <div className="certificate-status-label">
          Current membership status:{" "}
          <strong>
            {membershipStatus || "Not specified"}
          </strong>
        </div>
      </div>
    );
  }

  /* ========================================================
     CERTIFICATE PAGE
  ======================================================== */

  return (
    <main className="membership-certificate-page">
      {/* PAGE HEADING */}

      <div className="certificate-page-heading">
        <div>
          <span className="certificate-eyebrow">
            MEMBERSHIP DOCUMENT
          </span>

          <h1>Membership Certificate</h1>

          <p>
            Your official confirmation of membership in
            Jumuiya ya Vijana wa Pwani.
          </p>
        </div>

        <div className="certificate-page-actions">
          <button
            type="button"
            className="certificate-action-button"
            onClick={handlePrint}
          >
            <Printer size={17} />
            Print
          </button>

          <button
            type="button"
            className="certificate-action-button certificate-download-button"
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

      <div className="certificate-preview-container">
        <article
          className="membership-certificate"
          ref={certificateRef}
        >
          <div className="certificate-top-band" />

          <div className="certificate-bottom-band" />

          <div className="certificate-inner-border" />

          {/* WATERMARK */}

          <img
            src={watermark}
            alt=""
            className="certificate-watermark"
          />

          <div className="certificate-content">

            {/* HEADER */}

            <header className="certificate-header">
              <img
                src={logo}
                alt="JVP Logo"
                className="certificate-logo"
              />

              <h2>
                Jumuiya ya Vijana wa Pwani
              </h2>

              <div className="certificate-header-rule">
                <span />
              </div>
            </header>

            {/* CERTIFICATE TITLE */}

            <section className="certificate-title-section">
              <h1>CERTIFICATE</h1>

              <h3>OF MEMBERSHIP</h3>

              <p>
                This is proudly presented to
              </p>
            </section>

            {/* MEMBER NAME */}

            <section className="certificate-member-section">
              <h2>
                {fullName || "Member Name"}
              </h2>

              <div className="certificate-name-line" />
            </section>

            {/* CERTIFICATE DESCRIPTION */}

            <section className="certificate-description">
              <p>
                has been duly registered as a member of{" "}
                <strong>
                  Jumuiya ya Vijana wa Pwani
                </strong>
                , representing{" "}
                <strong>
                  {location || "Not specified"}
                </strong>
                . This certificate confirms membership
                number:{" "}
                <strong>
                  ({memberNumber || "Not specified"})
                </strong>
                , held since{" "}
                <strong>
                  {formattedJoinedDate}
                </strong>
                , and the bearer's place in building a
                better Coast Region through youth leadership.
              </p>
            </section>

            {/* CERTIFICATE FOOTER */}

            <footer className="certificate-footer">

              {/* PRESIDENT'S SIGNATURE */}

              <div className="certificate-signature-column">
                <div className="certificate-signature-area">
                  <img
                    src={signature}
                    alt="President's signature"
                  />
                </div>

                <div className="certificate-footer-line" />

                <strong>President</strong>

                <span>
                  Jumuiya ya Vijana wa Pwani
                </span>
              </div>

              {/* QR VERIFICATION */}

              <div className="certificate-qr-column">
                {verificationUrl ? (
                  <QRCode
                    value={verificationUrl}
                    size={76}
                    level="M"
                    bgColor="#ffffff"
                    fgColor="#032F5E"
                  />
                ) : (
                  <div className="certificate-qr-placeholder">
                    QR unavailable
                  </div>
                )}

                <span>
                  Scan to verify the membership
                </span>
              </div>

              {/* DATE OF ISSUE */}

              <div className="certificate-date-column">
                <div className="certificate-date-value">
                  {formattedJoinedDate}
                </div>

                <div className="certificate-footer-line" />

                <strong>Date of Issue</strong>
              </div>

            </footer>
          </div>
        </article>
      </div>
    </main>
  );
}

export default MembershipCertificate;
