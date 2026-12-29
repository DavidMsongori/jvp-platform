
import { useMemo, useRef } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import MembershipCard from "./components/MembershipCard";
import CardFront from "./components/CardFront";
import CardBack from "./components/CardBack";
import CardActions from "./components/CardActions";

import { useProfile } from "../../context/ProfileContext";

import "./styles/membership-card.css";
import "./styles/membership-card-front.css";
import "./styles/membership-card-back.css";
import "./styles/membership-card-actions.css";
import "./styles/membership-card-print.css";

const MembershipCardPage = () => {
  const {
    profile,
    loading,
    reloadProfile,
    fullName,
    memberNumber,
    membershipStatus,
    joinedDate,
  } = useProfile();

  const cardRef = useRef(null);
  const printRef = useRef(null);

  const formattedJoinedDate = useMemo(() => {
    if (!joinedDate) return "-";

    return new Date(joinedDate).toLocaleDateString("en-KE", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  }, [joinedDate]);

  /* ==========================================
     PRINT FRONT AND BACK
  ========================================== */

  const handlePrint = () => {
    if (!printRef.current) return;

    window.print();
  };

  /* ==========================================
     DOWNLOAD TWO-SIDED PDF
  ========================================== */

  const handleDownload = async () => {
    if (!printRef.current) return;

    const faces = printRef.current.querySelectorAll(
      ".membership-card-print-face"
    );

    if (faces.length !== 2) {
      alert("Unable to prepare both sides of your membership card.");
      return;
    }

    try {
      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const cardWidth = 180;
      const cardHeight = cardWidth / 1.586;

      const x = (pageWidth - cardWidth) / 2;
      const y = (pageHeight - cardHeight) / 2;

      for (let index = 0; index < faces.length; index += 1) {
        const canvas = await html2canvas(faces[index], {
          scale: 3,
          useCORS: true,
          backgroundColor: "#ffffff",
        });

        if (index > 0) {
          pdf.addPage("a4", "landscape");
        }

        pdf.addImage(
          canvas.toDataURL("image/png"),
          "PNG",
          x,
          y,
          cardWidth,
          cardHeight
        );
      }

      pdf.save(`${memberNumber || "membership-card"}.pdf`);
    } catch (error) {
      console.error("Membership card PDF generation failed:", error);
      alert("Unable to download your membership card. Please try again.");
    }
  };

  /* ==========================================
     SHARE VERIFICATION LINK
  ========================================== */

  const handleShare = async () => {
    if (!memberNumber) {
      alert("Your membership number has not been assigned yet.");
      return;
    }

    const verificationUrl =
      `${window.location.origin}/verify/${encodeURIComponent(memberNumber)}`;

    if (navigator.share) {
      try {
        await navigator.share({
          title: "JVP Membership Verification",
          text: `${fullName}'s official JVP membership verification.`,
          url: verificationUrl,
        });

        return;
      } catch (error) {
        if (error.name === "AbortError") return;
      }
    }

    try {
      await navigator.clipboard.writeText(verificationUrl);
      alert("Membership verification link copied successfully.");
    } catch {
      alert("Unable to copy the verification link.");
    }
  };

  /* ==========================================
     REFRESH PROFILE
  ========================================== */

  const handleRefresh = async () => {
    await reloadProfile(false);
  };

  /* ==========================================
     LOADING
  ========================================== */

  if (loading && !profile) {
    return (
      <div className="membership-card-page-loading">
        Loading membership card...
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="membership-card-page-loading">
        Unable to load your membership card.
      </div>
    );
  }

  return (
    <div className="membership-card-page">
      <div className="membership-card-header">
        <h1>Membership Card</h1>
        <p>
          Your official JVP Connect digital membership card.
        </p>
      </div>

      {/* INTERACTIVE CARD */}
      <div ref={cardRef}>
        <MembershipCard
          member={profile}
          profile={profile}
          fullName={fullName}
          memberNumber={memberNumber}
          membershipStatus={membershipStatus}
          joinedDate={formattedJoinedDate}
        />
      </div>

      {/* PRINT AND PDF VERSIONS: FRONT THEN BACK */}
      <div
        ref={printRef}
        className="membership-card-print-area"
        aria-hidden="true"
      >
        <div className="membership-card-print-page">
          <div className="membership-card-print-face">
            <CardFront
              profile={profile}
              fullName={fullName}
              memberNumber={memberNumber}
              membershipStatus={membershipStatus}
              joinedDate={formattedJoinedDate}
            />
          </div>
        </div>

        <div className="membership-card-print-page">
          <div className="membership-card-print-face">
            <CardBack
              profile={profile}
              fullName={fullName}
              memberNumber={memberNumber}
              membershipStatus={membershipStatus}
            />
          </div>
        </div>
      </div>

      <CardActions
        loading={loading}
        onPrint={handlePrint}
        onDownload={handleDownload}
        onShare={handleShare}
        onRefresh={handleRefresh}
      />
    </div>
  );
};

export default MembershipCardPage;
