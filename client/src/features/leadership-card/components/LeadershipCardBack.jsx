
import React from "react";
import QRCode from "react-qr-code";
import { CalendarDays, Fingerprint } from "lucide-react";

const formatDate = (value) => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-KE", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
};

const LeadershipCardBack = ({ leader, card }) => {
  if (!leader || !card) return null;

  const verificationUrl =
    card.verificationUrl ||
    `${window.location.origin}/leadership-card/verify/${encodeURIComponent(
      card.verificationCode || ""
    )}`;

  return (
    <div className="leadership-card-back">

      {/* SMALL WHITE TOP SECTION */}
      <div className="leadership-card-back-top" />

      {/* THICK NAVY SEPARATOR */}
      <div className="leadership-card-back-navy-line" />

      {/* MAIN WHITE CONTENT */}
      <div className="leadership-card-back-content">

        {/* LEFT: QR CODE */}
        <div className="leadership-card-qr-section">

          <div className="leadership-card-qr-box">
            <QRCode
              value={verificationUrl}
              size={112}
              level="H"
              bgColor="#ffffff"
              fgColor="#032F5E"
            />
          </div>

          <p>SCAN TO VERIFY</p>

        </div>

        {/* RIGHT: VERIFICATION AND EXPIRY */}
        <div className="leadership-card-back-information">

          <div className="leadership-card-back-details">

            {/* VERIFICATION CODE */}
            <div className="leadership-card-back-detail">

              <Fingerprint size={17} />

              <span>
                <small>VERIFICATION CODE</small>

                <strong>
                  {card.verificationCode || "Not available"}
                </strong>
              </span>

            </div>

            {/* CARD EXPIRY */}
            <div className="leadership-card-back-detail">

              <CalendarDays size={17} />

              <span>
                <small>CARD EXPIRY</small>

                <strong>
                  {formatDate(card.expiresAt || leader.termEnd)}
                </strong>
              </span>

            </div>

          </div>

          {/* OFFICIAL IDENTIFICATION STATEMENT */}
          <div className="leadership-card-official-statement">

            <p>
              This card identifies the holder as a Leader of the
              Jumuiya ya Vijana wa Pwani. Scan the QR code with any
              phone camera to confirm it is genuine and active.
              Property of the Jumuiya ya Vijana wa Pwani.
              Not transferable. Must be produced on request at
              Council events. If found, please return to the
              JVP Secretariat Offices Across Coast.
            </p>

          </div>

        </div>

      </div>

      {/* YELLOW WEBSITE FOOTER */}
      <div className="leadership-card-back-footer">
        <span>https://jvp-platform.vercel.app/</span>
      </div>

    </div>
  );
};

export default LeadershipCardBack;
