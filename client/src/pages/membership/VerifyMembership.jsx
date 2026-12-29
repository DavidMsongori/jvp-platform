import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  ShieldCheck,
  ShieldAlert,
  UserRound,
  RefreshCw,
} from "lucide-react";

import PageLayout from "../../components/common/PageLayout";
import { verifyMembershipCard } from "../../services/member.service";

import "./VerifyMembership.css";

function VerifyMembership() {
  const { memberNumber } = useParams();

  const [member, setMember] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadVerification = async () => {
    setLoading(true);
    setError("");
    setMember(null);

    try {
      const response = await verifyMembershipCard(memberNumber);

      if (!response?.success || !response?.data) {
        throw new Error(
          response?.message || "Unable to verify this membership."
        );
      }

      setMember(response.data);
    } catch (err) {
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to verify membership. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (memberNumber) {
      loadVerification();
    } else {
      setError("A membership number was not provided.");
      setLoading(false);
    }
  }, [memberNumber]);

  const isValid = member?.isValid === true;

  return (
    <PageLayout>
      <main className="jvp-verification-page">
        <div className="jvp-verification-container">
          <div className="jvp-verification-heading">
            <span className="jvp-verification-eyebrow">
              JUMUIYA YA VIJANA WA PWANI
            </span>

            <h1>Membership Verification</h1>

            <p>
              Verify the authenticity and current status of a JVP
              membership card.
            </p>
          </div>

          {loading && (
            <div className="jvp-verification-state">
              <RefreshCw className="jvp-verification-spinner" size={34} />
              <h2>Verifying membership...</h2>
              <p>Please wait while we check the membership records.</p>
            </div>
          )}

          {!loading && error && (
            <div className="jvp-verification-state jvp-verification-error">
              <ShieldAlert size={42} />
              <h2>Verification Unavailable</h2>
              <p>{error}</p>

              <button
                type="button"
                onClick={loadVerification}
                className="jvp-verification-retry"
              >
                Try Again
              </button>
            </div>
          )}

          {!loading && member && (
            <section className="jvp-verification-card">
              <div
                className={`jvp-verification-status ${
                  isValid ? "is-valid" : "is-invalid"
                }`}
              >
                {isValid ? (
                  <ShieldCheck size={25} />
                ) : (
                  <ShieldAlert size={25} />
                )}

                <div>
                  <strong>
                    {isValid
                      ? "Verified Active Member"
                      : "Membership Not Active"}
                  </strong>

                  <span>
                    {isValid
                      ? "This membership is currently valid."
                      : "This membership is not currently active."}
                  </span>
                </div>
              </div>

              <div className="jvp-verification-member">
                <div className="jvp-verification-photo">
                  {member.profilePhoto ? (
                    <img
                      src={member.profilePhoto}
                      alt={member.fullName || "JVP member"}
                    />
                  ) : (
                    <UserRound size={48} />
                  )}
                </div>

                <div className="jvp-verification-member-details">
                  <span className="jvp-verification-label">
                    MEMBER NAME
                  </span>

                  <h2>{member.fullName || "Name unavailable"}</h2>
                </div>
              </div>

              <div className="jvp-verification-details">
                <div>
                  <span>Membership Number</span>
                  <strong>{member.memberNumber}</strong>
                </div>

                <div>
                  <span>County</span>
                  <strong>{member.county || "Not provided"}</strong>
                </div>

                <div>
                  <span>Membership Status</span>
                  <strong className={isValid ? "active-text" : "inactive-text"}>
                    {member.membershipStatus || "Unknown"}
                  </strong>
                </div>

                <div>
                  <span>Membership Expiry</span>
                  <strong>
                    {member.membershipExpiry
                      ? new Date(member.membershipExpiry).toLocaleDateString()
                      : "Not specified"}
                  </strong>
                </div>
              </div>

              <div className="jvp-verification-footer">
                <ShieldCheck size={17} />
                <span>
                  Verification provided by JVP Connect.
                </span>
              </div>
            </section>
          )}

          <p className="jvp-verification-disclaimer">
            This page verifies the membership information recorded in
            the official JVP Connect system. It does not replace any
            additional identification requirements.
          </p>
        </div>
      </main>
    </PageLayout>
  );
}

export default VerifyMembership;