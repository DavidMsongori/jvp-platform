
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";

import { getPublicAwards } from "../../services/awardService";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";

import AwardsHero from "./AwardsHero";

import "./Awards.css";

export default function Awards() {
  const [awards, setAwards] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let isMounted = true;

    const loadAwards = async () => {
      try {
        const response = await getPublicAwards();

        if (!isMounted) return;

        const data =
          response?.data?.awards ??
          response?.data ??
          response?.awards ??
          [];

        setAwards(Array.isArray(data) ? data : []);
      } catch (err) {
        if (isMounted) {
          setError(
            err.response?.data?.message ||
              "Unable to load published awards. Please try again later."
          );
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    loadAwards();

    return () => {
      isMounted = false;
    };
  }, []);

  return (
    <>
      <Navbar />

      <main className="awards-page">
        {/* =========================================
            AWARDS HERO
        ========================================= */}

        <AwardsHero />

        {/* =========================================
            PUBLISHED AWARDS
        ========================================= */}

        <section
          className="awards-content"
          id="published-awards"
        >
          <h2>Published Awards</h2>

          <p>
            Explore the published award editions and their
            categories. Eligible JVP members can verify their
            membership and participate in voting.
          </p>

          {/* LOADING */}

          {loading && (
            <p>Loading published awards...</p>
          )}

          {/* ERROR */}

          {!loading && error && (
            <p
              role="alert"
              className="awards-error"
            >
              {error}
            </p>
          )}

          {/* EMPTY STATE */}

          {!loading && !error && awards.length === 0 && (
            <div className="awards-empty">
              <h3>No published awards yet</h3>

              <p>
                The JVP Awards Secretariat is preparing
                the official awards. Please check back
                for updates.
              </p>
            </div>
          )}

          {/* AWARD CARDS */}

          {!loading && !error && awards.length > 0 && (
            <div className="awards-category-grid">
              {awards.map((award) => {
                const categories = Array.isArray(
                  award.categories
                )
                  ? award.categories.filter(
                      (category) =>
                        category.status === "active"
                    )
                  : [];

                const votingEnabled =
                  award.voting?.enabled === true &&
                  award.status === "published";

                return (
                  <article
                    className="awards-category-card"
                    key={award._id}
                  >
                    <h3>
                      {award.title ||
                        `JVP Awards ${award.year}`}
                    </h3>

                    <p>
                      {award.description ||
                        "Celebrating outstanding youth leadership and community impact."}
                    </p>

                    <p>
                      <strong>Year:</strong>{" "}
                      {award.year}
                    </p>

                    <p>
                      <strong>Categories:</strong>{" "}
                      {categories.length}
                    </p>

                    <Link
                      to={`/awards/${award._id}`}
                      className="awards-category-nominate-btn"
                    >
                      {votingEnabled
                        ? "Explore & Vote →"
                        : "View Award →"}
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </section>
      </main>

      <Footer />
    </>
  );
}
