
import { useEffect, useRef, useState } from "react";
import {
  CalendarDays,
  CheckCircle2,
  Loader2,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import { useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import {
  initiateRenewalPayment,
  checkPaymentStatus,
} from "../../services/payment.service";

import "./RenewMembership.css";

function RenewMembership() {
  const navigate = useNavigate();

  const { member, refreshProfile } = useAuth();

  const [phone, setPhone] = useState(
    member?.phone || ""
  );

  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [reference, setReference] = useState("");

  const intervalRef = useRef(null);

  const membershipExpiry = member?.membershipExpiry
    ? new Date(member.membershipExpiry)
    : null;

  const formattedExpiry = membershipExpiry &&
    !Number.isNaN(membershipExpiry.getTime())
      ? membershipExpiry.toLocaleDateString("en-KE", {
          day: "numeric",
          month: "long",
          year: "numeric",
        })
      : "Not available";

  const stopPolling = () => {
    if (intervalRef.current) {
      clearInterval(intervalRef.current);
      intervalRef.current = null;
    }

    setChecking(false);
  };

  useEffect(() => {
    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, []);

  const handleRenewalSuccess = async () => {
    stopPolling();
    setError("");

    setMessage(
      "Renewal payment received. Updating your membership..."
    );

    try {
      await refreshProfile();

      navigate("/dashboard", {
        replace: true,
      });
    } catch (err) {
      console.error("Renewal profile refresh failed:", err);

      setMessage(
        "Payment received. Please refresh your membership details."
      );
    }
  };

  const startPolling = (paymentReference) => {
    stopPolling();
    setChecking(true);

    intervalRef.current = setInterval(async () => {
      try {
        const response = await checkPaymentStatus({
  reference: paymentReference,
});

const responseData = response?.data || {};

const payment = responseData.payment;

        if (
          responseData.completed &&
          payment?.status === "successful"
        ) {
          await handleRenewalSuccess();
          return;
        }

        if (
          payment?.status === "failed" ||
          payment?.status === "cancelled"
        ) {
          stopPolling();

          setError(
            "The renewal payment was not completed. Please try again."
          );
        }
      } catch (err) {
        console.error(
          "Renewal payment status check failed:",
          err
        );
      }
    }, 5000);
  };

  const handleRenewal = async (event) => {
    event.preventDefault();

    setError("");
    setMessage("");

    const normalizedPhone = phone.replace(/\s+/g, "");

    if (!/^(?:254|0)(?:7|1)\d{8}$/.test(normalizedPhone)) {
      setError("Enter a valid Kenyan M-Pesa phone number.");
      return;
    }

    try {
      setLoading(true);

      const response = await initiateRenewalPayment({
        phoneNumber: normalizedPhone,
        email: member?.email || null,
        fullName: [
          member?.firstName,
          member?.middleName,
          member?.lastName,
        ]
          .filter(Boolean)
          .join(" "),
        method: "M-PESA",
      });

      const data =
        response?.data?.data ||
        response?.data ||
        response ||
        {};

      if (data.alreadyCompleted) {
        await handleRenewalSuccess();
        return;
      }

      if (data.reference) {
        setReference(data.reference);
      }

      if (data.checkoutUrl) {
        window.location.href = data.checkoutUrl;
        return;
      }

      if (data.reference) {
        setMessage(
          "Payment request initiated. Complete the M-Pesa prompt on your phone."
        );

        startPolling(data.reference);
        return;
      }

      throw new Error(
        response?.message ||
          "The payment request could not be initiated."
      );
    } catch (err) {
      setError(
        err?.message ||
          err?.data?.message ||
          "Unable to initiate membership renewal. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="renew-membership-page">
      <section className="renew-membership-card">
        <div className="renew-membership-icon">
          <CalendarDays size={30} />
        </div>

        <h1>Renew Your Membership</h1>

        <p className="renew-membership-description">
          Renew your JVP membership to continue enjoying
          access to member programmes, opportunities and services.
        </p>

        <div className="renew-membership-details">
          <div>
            <span>Membership number</span>
            <strong>
              {member?.memberNumber || "Not available"}
            </strong>
          </div>

          <div>
            <span>Previous expiry date</span>
            <strong>{formattedExpiry}</strong>
          </div>
        </div>

        <div className="renew-membership-notice">
          <ShieldCheck size={20} />
          <p>
            Annual renewal is payable. Initial registration
            for new members remains free.
          </p>
        </div>

        <form onSubmit={handleRenewal}>
          <label htmlFor="renewal-phone">
            M-Pesa phone number
          </label>

          <div className="renew-membership-phone">
            <Smartphone size={19} />

            <input
              id="renewal-phone"
              type="tel"
              value={phone}
              onChange={(event) =>
                setPhone(event.target.value)
              }
              placeholder="07XXXXXXXX"
              required
            />
          </div>

          {error && (
            <p className="renew-membership-error">
              {error}
            </p>
          )}

          {message && (
            <p className="renew-membership-message">
              {message}
            </p>
          )}

          {reference && (
            <p className="renew-membership-reference">
              Payment reference: {reference}
            </p>
          )}

          <button
            type="submit"
            disabled={loading || checking}
          >
            {loading ? (
              <>
                <Loader2 className="renew-spinner" size={18} />
                Initiating payment...
              </>
            ) : checking ? (
              <>
                <Loader2 className="renew-spinner" size={18} />
                Awaiting payment...
              </>
            ) : (
              "Continue to M-Pesa Renewal"
            )}
          </button>
        </form>

        <div className="renew-membership-secure">
          <CheckCircle2 size={16} />
          Secure payment powered by PayHero
        </div>
      </section>
    </main>
  );
}

export default RenewMembership;
