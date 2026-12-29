import QRCode from "react-qr-code";
import signature from "../../../assets/images/signature.png";

const CardBack = ({ memberNumber }) => {
  const verificationUrl = memberNumber
    ? `${window.location.origin}/verify/${encodeURIComponent(memberNumber)}`
    : `${window.location.origin}/membership`;

  return (
    <div className="card-back">
      <div className="card-back-top-strip" />

      {/* Plain navy band */}
      <div className="card-back-navy-band" />

      <div className="card-back-content">
        {/* Left: QR code and number only */}
        <section className="card-back-qr-section">
          <div className="card-back-qr-container">
            <QRCode
              value={verificationUrl}
              size={190}
              bgColor="#ffffff"
              fgColor="#032f5e"
              level="H"
            />
          </div>

          <div className="card-back-member-number">
            <strong>{memberNumber || "Not assigned"}</strong>
          </div>
        </section>

        {/* Right: Identification and signature */}
        <section className="card-back-official-section">
          <h3>Official Identification</h3>

          <p className="card-back-identification-text">
            This card identifies the holder as a member of the Jumuiya ya
            Vijana wa Pwani. Scan the QR code with any phone camera to
            confirm it is genuine and active.
          </p>

          <p className="card-back-property-text">
            Property of the Jumuiya ya Vijana wa Pwani. Not transferable.
            Must be produced on request at Council events. If found, please
            return to the JVP Secretariat Offices Across Coast.
          </p>

          <div className="card-back-signature-area">
            <div className="card-back-signature-image">
              <img
                src={signature}
                alt="President's signature"
              />
            </div>

            <div className="card-back-signature-line" />

            <span className="card-back-signature-label">
              President's Authorized Signature
            </span>
          </div>
        </section>
      </div>

      {/* Thicker yellow website strip */}
      <div className="card-back-bottom-strip">
        <span>https://jvp-platform.vercel.app</span>
      </div>
    </div>
  );
};

export default CardBack;