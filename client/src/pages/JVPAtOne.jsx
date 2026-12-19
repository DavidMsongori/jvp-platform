
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/layout/Navbar";
import Footer from "../components/layout/Footer";

import {
  registerJVPAtOne,
  getJVPAtOnePhotos,
} from "../services/jvpAtOneService";

import "./JVPAtOne.css";

const EVENT_DATE = new Date("2026-12-22T00:00:00+03:00");

function getCountdown() {
  const remaining = Math.max(0, EVENT_DATE.getTime() - Date.now());

  return {
    Days: Math.floor(remaining / 86400000),
    Hours: Math.floor((remaining % 86400000) / 3600000),
    Minutes: Math.floor((remaining % 3600000) / 60000),
    Seconds: Math.floor((remaining % 60000) / 1000),
  };
}

export default function JVPAtOne() {
  const [countdown, setCountdown] = useState(getCountdown);
  const [constituency, setConstituency] = useState("");
  const [ward, setWard] = useState("");
  const [formMessage, setFormMessage] = useState("");
  const [registrationSuccess, setRegistrationSuccess] = useState(false);
  const [isRegistering, setIsRegistering] = useState(false);

  const [photos, setPhotos] = useState([]);
  const [isLoadingPhotos, setIsLoadingPhotos] = useState(true);
  const [galleryError, setGalleryError] = useState("");

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCountdown(getCountdown());
    }, 1000);

    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    let cancelled = false;

    async function loadPhotos() {
      try {
        setIsLoadingPhotos(true);
        setGalleryError("");

        const data = await getJVPAtOnePhotos();

        if (!cancelled) {
          setPhotos(data.photos || []);
        }
      } catch (error) {
        if (!cancelled) {
          setGalleryError(
            error.message || "Unable to load gallery photos."
          );
        }
      } finally {
        if (!cancelled) {
          setIsLoadingPhotos(false);
        }
      }
    }

    loadPhotos();

    return () => {
      cancelled = true;
    };
  }, []);

  async function handleRegistration(event) {
    event.preventDefault();

    if (isRegistering) return;

    setFormMessage("");
    setRegistrationSuccess(false);

    const form = event.currentTarget;
    const formData = new FormData(form);

    const registration = {
      fullName: formData.get("fullName"),
      phone: formData.get("phone"),
      constituency,
      ward,
    };

    try {
      setIsRegistering(true);

      const result = await registerJVPAtOne(registration);

      setRegistrationSuccess(true);
      setFormMessage(
        result.message || "Registration completed successfully!"
      );

      form.reset();
      setConstituency("");
      setWard("");
    } catch (error) {
      setRegistrationSuccess(false);
      setFormMessage(
        error.message || "Registration failed. Please try again."
      );
    } finally {
      setIsRegistering(false);
    }
  }

  return (
    <>
      <Navbar />

      <main className="jvp-anniversary">

        {/* ANNIVERSARY HERO */}
        <section className="jvp-hero" aria-labelledby="jvp-hero-title">
          <div className="jvp-hero-inner">
            <div className="jvp-hero-copy">
              <span className="jvp-hero-eyebrow">
                JUMUIYA YA VIJANA WA PWANI PRESENTS
              </span>

              <h1 id="jvp-hero-title">
                JVP <span>@ 1</span>
              </h1>

              <h2>
                One Year of Purpose.
                <span>A Lifetime of Possibilities.</span>
              </h2>

              <p className="jvp-hero-description">
                Celebrating our first anniversary and the journey of
                youth leadership, connection and shared ambition.
              </p>

              <div className="jvp-hero-details">
                <div className="jvp-hero-detail">
                  <span className="jvp-hero-detail-icon">DATE</span>
                  <div>
                    <strong>Tuesday, 22 December 2026</strong>
                    <small>Our First Anniversary</small>
                  </div>
                </div>

                <div className="jvp-hero-detail">
                  <span className="jvp-hero-detail-icon">PLACE</span>
                  <div>
                    <strong>Lamu County, Kenya</strong>
                    <small>Mpeketoni Boys School, Lamu West</small>
                  </div>
                </div>
              </div>

              <div className="jvp-hero-actions">
                <Link
                  to="/jvp-at-one/register"
                  className="jvp-button jvp-button-gold"
                >
                  Register for JVP @ 1
                </Link>

                <a
                  href="#countdown"
                  className="jvp-button jvp-button-outline"
                >
                  Explore Celebration
                </a>
              </div>
            </div>

            <div className="jvp-anniversary-visual">
              <div className="jvp-anniversary-ring">
                <div className="jvp-anniversary-mark">
                  <span className="jvp-anniversary-small">JVP</span>
                  <strong className="jvp-anniversary-number">1</strong>
                  <span className="jvp-anniversary-st">ST</span>
                  <span className="jvp-anniversary-label">
                    ANNIVERSARY
                  </span>
                  <span className="jvp-anniversary-year">
                    2025 — 2026
                  </span>
                </div>
              </div>

              <span className="jvp-hero-visual-caption">
                ONE YEAR. ONE MOVEMENT. SHARED PURPOSE.
              </span>
            </div>
          </div>

          <a className="jvp-hero-scroll" href="#countdown">
            <span>SCROLL TO EXPLORE</span>
            <span aria-hidden="true">↓</span>
          </a>
        </section>

        {/* COUNTDOWN */}
        <section
          className="jvp-section jvp-countdown-section"
          id="countdown"
        >
          <div className="jvp-section-heading">
            <span className="jvp-kicker">The countdown is on</span>
            <h2>Countdown to JVP @ 1</h2>
            <p>
              Join us in Lamu County on 22 December 2026 as we celebrate
              one year of purpose and a future of possibilities.
            </p>
          </div>

          <div className="jvp-countdown">
            {Object.entries(countdown).map(([label, value]) => (
              <div className="jvp-countdown-item" key={label}>
                <strong>{String(value).padStart(2, "0")}</strong>
                <span>{label}</span>
              </div>
            ))}
          </div>
        </section>

        {/* LIVE GALLERY */}
        <section className="jvp-section" id="gallery">
          <div className="jvp-section-heading">
            <span className="jvp-kicker">Moments worth remembering</span>
            <h2>Our Year in Pictures</h2>
            <p>
              A glimpse of the people and moments behind the JVP story.
            </p>
          </div>

          {isLoadingPhotos ? (
            <p className="jvp-note" role="status">
              Loading anniversary photos...
            </p>
          ) : galleryError ? (
            <div className="jvp-gallery-placeholder">
              <p className="jvp-note" role="status">
                {galleryError}
              </p>
            </div>
          ) : photos.length === 0 ? (
            <div className="jvp-gallery-placeholder">
              <div>
                <span>01</span>
                <strong>Youth leadership</strong>
              </div>
              <div>
                <span>02</span>
                <strong>Community initiatives</strong>
              </div>
              <div>
                <span>03</span>
                <strong>Our coastal journey</strong>
              </div>
              <div>
                <span>04</span>
                <strong>Unity in action</strong>
              </div>
              <div>
                <span>05</span>
                <strong>Moments together</strong>
              </div>
            </div>
          ) : (
            <div className="jvp-gallery-placeholder jvp-gallery-live">
              {photos.slice(0, 5).map((photo) => (
                <article className="jvp-gallery-photo" key={photo._id}>
                  <img
                    src={photo.secureUrl}
                    alt={photo.title || "JVP anniversary moment"}
                    loading="lazy"
                  />

                  <div className="jvp-gallery-photo-caption">
                    <strong>{photo.title || "JVP @ 1"}</strong>
                    {photo.caption && <p>{photo.caption}</p>}
                  </div>
                </article>
              ))}
            </div>
          )}

          <p className="jvp-note">
            {photos.length > 0
              ? `${photos.length} photo${photos.length === 1 ? "" : "s"} in the JVP @ 1 gallery.`
              : "Anniversary photos will appear here once they have been uploaded by an authorized administrator."}
          </p>

          <div className="jvp-gallery-actions">
            <Link
              to="/jvp-at-one/gallery"
              className="jvp-button jvp-button-gold"
            >
              View Full Gallery
            </Link>
          </div>
        </section>

        {/* ANNIVERSARY EVENT AND REGISTRATION */}
        <section
          className="jvp-section jvp-celebration"
          id="celebration"
        >
          <div className="jvp-celebration-copy">
            <span className="jvp-eyebrow">THE JOURNEY CONTINUES</span>
            <h2>Celebrate JVP @ 1</h2>
            <p>
              Join us in Lamu County as we celebrate our first year and look
              ahead to a future of greater impact.
            </p>

            <div className="jvp-event-detail">
              <span>📅</span>
              <div>
                <strong>Tuesday, 22 December 2026</strong>
                <small>First Anniversary Celebration</small>
              </div>
            </div>

            <div className="jvp-event-detail">
              <span>📍</span>
              <div>
                <strong>Lamu County, Kenya</strong>
                <small>Mpeketoni Boys School, Bahari Ward, Lamu West</small>
              </div>
            </div>
          </div>

          <div className="jvp-registration-invitation">
            <h3>Be Part of JVP @ 1</h3>

            <p>
              Whether you are a leader or a young person from Lamu County,
              register to be part of our first anniversary celebration.
            </p>

            <div className="jvp-registration-actions">
              <Link
                to="/jvp-at-one/register"
                className="jvp-button jvp-button-gold"
              >
                Youth Registration
              </Link>

              <Link
                to="/jvp-at-one/leaders/register"
                className="jvp-button jvp-button-gold"
              >
                Leaders Registration
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
