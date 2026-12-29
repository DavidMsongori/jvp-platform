import { useCallback, useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  ShieldCheck,
  ShieldAlert,
  UserRound,
  RefreshCw,
  CalendarDays,
  MapPin,
  BriefcaseBusiness,
  Fingerprint,
} from "lucide-react";

import PageLayout from "../../components/common/PageLayout";
import leadershipCardService from "../../services/leadershipCard.service";

import "./VerifyLeadershipCard.css";

const formatDate = (value) => {
  if (!value) return "Not specified";

  const date = new Date(value);

  if (Number.isNaN(date.getTime())) return "Not specified";

  return date.toLocaleDateString("en-KE", {
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatLabel = (value) => {
  if (!value) return "Not specified";

  return String(value)
    .replace(/[_-]/g, " ")
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
};

function VerifyLeadershipCard() {
  const { code } = useParams();

  const [verification, setVerification] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadVerification = useCallback(async () => {
    setLoading(true);
    setError("");
    setVerification(null);

    try {
      const response =
        await leadershipCardService.verifyLeadershipCard(code);

      if (!response?.success || !response?.data) {
        throw new Error(
          response?.message ||
            "Unable to verify this leadership card."
        );
      }

      setVerification(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to verify this leadership card. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }, [code]);

  useEffect(() => {
    if (code) {
      loadVerification();
    } else {
      setError("A leadership verification code was not provided.");
      setLoading(false);
    }
  }, [code, loadVerification]);

  const isValid = verification?.verified === true;
  const leader = verification?.card?.leader;
  const card = verification?.card?.card;

  const jurisdiction = [
    leader?.ward,
    leader?.constituency,
    leader?.county,
  ]
    .filter(Boolean)
    .join(", ");

  return (
    <PageLayout>
      <main className="jvp-leadership-verification-page">
        <div className="jvp-leadership-verification-container">
          <header className="jvp-leadership-verification-heading">
            <span className="jvp-leadership-verification-eyebrow">
              JUMUIYA YA VIJANA WA PWANI
            </span>

            <h1>Leadership Card Verification</h1>

            <p>
              Verify the authenticity and current validity of an
              official JVP leadership identification card.
            </p>
          </header>

          {loading && (
            <div className="jvp-leadership-verification-state">
              <RefreshCw
                className="jvp-leadership-verification-spinner"
                size={34}
              />
              <h2>Verifying leadership card...</h2>
              <p>
                Please wait while we check the official JVP
                leadership records.
              </p>
            </div>
          )}

          {!loading && error && (
            <div className="jvp-leadership-verification-state is-error">
              <ShieldAlert size={44} />
              <h2>Verification Unavailable</h2>
              <p>{error}</p>

              <button
                type="button"
                onClick={loadVerification}
                className="jvp-leadership-verification-retry"
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && verification && (
            <section className="jvp-leadership-verification-card">
              <div
                className={`jvp-leadership-verification-status ${
                  isValid ? "is-valid" : "is-invalid"
                }`}
              >
                {isValid ? (
                  <ShieldCheck size={28} />
                ) : (
                  <ShieldAlert size={28} />
                )}

                <div>
                  <strong>
                    {isValid
                      ? "Verified JVP Leader"
                      : "Leadership Card Not Valid"}
                  </strong>

                  <span>
                    {isValid
                      ? "This leadership card matches an active JVP leadership record."
                      : "This leadership card could not be confirmed as valid."}
                  </span>
                </div>
              </div>

              {leader && (
                <>
                  <div className="jvp-leadership-verification-profile">
                    <div className="jvp-leadership-verification-photo">
                      {leader.profilePhoto ? (
                        <img
                          src={leader.profilePhoto}
                          alt={leader.fullName || "JVP leader"}
                        />
                      ) : (
                        <UserRound size={52} />
                      )}
                    </div>

                    <div className="jvp-leadership-verification-person">
                      <span>OFFICIAL LEADERSHIP IDENTIFICATION</span>
                      <h2>
                        {leader.fullName || "Name unavailable"}
                      </h2>
                      <strong>
                        {leader.officeDisplayTitle ||
                          leader.position ||
                          "Leadership position"}
                      </strong>
                      {leader.category && (
                        <small>{formatLabel(leader.category)}</small>
                      )}
                    </div>
                  </div>

                  <div className="jvp-leadership-verification-details">
                    <div className="jvp-leadership-verification-detail">
                      <BriefcaseBusiness size={19} />
                      <div>
                        <span>Leadership Level</span>
                        <strong>
                          {formatLabel(leader.level || leader.scope)}
                        </strong>
                      </div>
                    </div>

                    <div className="jvp-leadership-verification-detail">
                      <MapPin size={19} />
                      <div>
                        <span>Jurisdiction</span>
                        <strong>
                          {jurisdiction || leader.scope || "Not specified"}
                        </strong>
                      </div>
                    </div>

                    <div className="jvp-leadership-verification-detail">
                      <Fingerprint size={19} />
                      <div>
                        <span>Appointment Type</span>
                        <strong>
                          {formatLabel(leader.appointmentType)}
                        </strong>
                      </div>
                    </div>

                    <div className="jvp-leadership-verification-detail">
                      <CalendarDays size={19} />
                      <div>
                        <span>Leadership Term</span>
                        <strong>
                          {formatDate(leader.termStart)} –{" "}
                          {formatDate(leader.termEnd)}
                        </strong>
                      </div>
                    </div>
                  </div>

                  <div className="jvp-leadership-verification-code">
                    <span>VERIFICATION CODE</span>
                    <strong>
                      {card?.verificationCode || code}
                    </strong>
                  </div>

                  <div className="jvp-leadership-verification-footer">
                    <span>
                      Issued: {formatDate(card?.issuedAt)}
                    </span>
                    <span>
                      Expires: {formatDate(card?.expiresAt)}
                    </span>
                  </div>
                </>
              )}
            </section>
          )}

          <p className="jvp-leadership-verification-disclaimer">
            This verification is based on leadership information
            recorded in the official JVP Connect system. It confirms
            the leadership record associated with this verification
            code and does not replace other identification
            requirements.
          </p>
        </div>
      </main>
    </PageLayout>
  );
}

export default VerifyLeadershipCard;