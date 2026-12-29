
import { useCallback, useEffect, useRef, useState } from "react";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";

import leadershipCardService from "../../services/leadershipCard.service";

import LeadershipCard from "./components/LeadershipCard";
import LeadershipCardFront from "./components/LeadershipCardFront";
import LeadershipCardBack from "./components/LeadershipCardBack";
import LeadershipCardActions from "./components/LeadershipCardActions";

import "./styles/leadership-card.css";
import "./styles/leadership-card-front.css";
import "./styles/leadership-card-back.css";
import "./styles/leadership-card-actions.css";
import "./styles/leadership-card-print.css";

const LeadershipCardPage = () => {
  const printRef = useRef(null);

  const [cardData, setCardData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadCard = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const response =
        await leadershipCardService.getMyLeadershipCard();

      const data = response?.data;

      if (!data?.leader || !data?.card) {
        throw new Error("Leadership card information is incomplete.");
      }

      setCardData(data);
    } catch (err) {
      console.error("Failed to load leadership card:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Unable to load your leadership card. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadCard();
  }, [loadCard]);

  const handleRefresh = () => {
    loadCard();
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownload = async () => {
    const printArea = printRef.current;

    if (!printArea) {
      setError("The leadership card could not be prepared for download.");
      return;
    }

    try {
      setError("");

      const frontElement = printArea.querySelector(
        ".leadership-card-print-front"
      );

      const backElement = printArea.querySelector(
        ".leadership-card-print-back"
      );

      if (!frontElement || !backElement) {
        throw new Error("Both sides of the leadership card are required.");
      }

      const pdf = new jsPDF({
        orientation: "landscape",
        unit: "mm",
        format: "a4",
      });

      const pageWidth = pdf.internal.pageSize.getWidth();
      const pageHeight = pdf.internal.pageSize.getHeight();

      const cardWidth = 140;
      const cardHeight = cardWidth / 1.586;

      const x = (pageWidth - cardWidth) / 2;
      const y = (pageHeight - cardHeight) / 2;

      const captureOptions = {
        scale: 3,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false,
      };

      const frontCanvas = await html2canvas(
        frontElement,
        captureOptions
      );

      const frontImage = frontCanvas.toDataURL("image/png");

      pdf.addImage(
        frontImage,
        "PNG",
        x,
        y,
        cardWidth,
        cardHeight
      );

      const backCanvas = await html2canvas(
        backElement,
        captureOptions
      );

      const backImage = backCanvas.toDataURL("image/png");

      pdf.addPage();

      pdf.addImage(
        backImage,
        "PNG",
        x,
        y,
        cardWidth,
        cardHeight
      );

      const safeName = (cardData?.leader?.fullName || "Leadership")
        .replace(/[^a-z0-9]/gi, "-")
        .replace(/-+/g, "-")
        .toLowerCase();

      pdf.save(`jvp-leadership-card-${safeName}.pdf`);
    } catch (err) {
      console.error("Leadership card PDF download failed:", err);

      setError(
        "Unable to download the leadership card. Please try again."
      );
    }
  };

  if (loading) {
    return (
      <div className="leadership-card-page">
        <div className="leadership-card-loading">
          <div className="leadership-card-spinner" />
          <p>Preparing your leadership card...</p>
        </div>
      </div>
    );
  }

  if (error && !cardData) {
    return (
      <div className="leadership-card-page">
        <div className="leadership-card-error">
          <h2>Leadership Card Unavailable</h2>
          <p>{error}</p>

          <button
            type="button"
            onClick={loadCard}
            className="leadership-card-retry-button"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  if (!cardData) {
    return null;
  }

  const { leader, card } = cardData;

  return (
    <div className="leadership-card-page">
      {/* PAGE HEADER */}
      <div className="leadership-card-page-header">
        <div>
          <span className="leadership-card-eyebrow">
            OFFICIAL JVP IDENTIFICATION
          </span>

          <h1>Leadership Identification Card</h1>

          <p>
            Your official Jumuiya ya Vijana wa Pwani leadership
            identification card.
          </p>
        </div>

        <span
          className={`leadership-card-status ${
            card.status === "active" ? "active" : ""
          }`}
        >
          {card.status || "Active"}
        </span>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div className="leadership-card-inline-error">
          {error}
        </div>
      )}

      {/* INTERACTIVE FLIPPING CARD */}
      <section className="leadership-card-display">
        <LeadershipCard
          leader={leader}
          card={card}
        />
      </section>

      {/* CARD ACTIONS */}
      <LeadershipCardActions
        loading={loading}
        onPrint={handlePrint}
        onDownload={handleDownload}
        onRefresh={handleRefresh}
      />

      <p className="leadership-card-page-note">
        Click the card to view the reverse side. Keep your
        identification card secure and present it when required
        for official JVP leadership verification.
      </p>

      {/* HIDDEN PRINT AND PDF CONTENT */}
      <div
        className="leadership-card-print-area"
        ref={printRef}
        aria-hidden="true"
      >
        <div className="leadership-card-print-page">
          <div className="leadership-card-print-face leadership-card-print-front">
            <LeadershipCardFront leader={leader} />
          </div>
        </div>

        <div className="leadership-card-print-page">
          <div className="leadership-card-print-face leadership-card-print-back">
            <LeadershipCardBack
              leader={leader}
              card={card}
            />
          </div>
        </div>
      </div>
    </div>
  );
};

export default LeadershipCardPage;
