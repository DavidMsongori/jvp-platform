
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";

import { useAuth } from "../../context/AuthContext";

import leadershipCardService from "../../services/leadershipCard.service";

import "./LoginForm.css";

function LoginForm() {
  const navigate = useNavigate();

  const { login } = useAuth();

  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  /* ==========================================
     CHECK LEADERSHIP STATUS
  ========================================== */

  const checkLeadershipStatus = async () => {
    try {
      const response =
        await leadershipCardService.getMyLeadershipCard();

      // Controller response:
      // {
      //   success: true,
      //   data: {
      //     leader: {...},
      //     card: {...}
      //   }
      // }

      const leadershipData = response?.data;

      const leader = leadershipData?.leader;
      const card = leadershipData?.card;

      return Boolean(
        leader?.id &&
        card?.status === "active"
      );

    } catch (err) {
      // A member without an active leadership
      // record receives 404 or 403.

      if (
        err?.response?.status === 404 ||
        err?.response?.status === 403
      ) {
        return false;
      }

      // Other errors may indicate a temporary
      // server or network problem.

      console.error(
        "Unable to verify leadership status:",
        err
      );

      return false;
    }
  };

  /* ==========================================
     ROLE-BASED REDIRECT
  ========================================== */

  const redirectUserByRole = async (user) => {
    const role = String(
      user?.role || "member"
    ).toLowerCase();

    // Superadmin and admin
    // retain priority access.

    if (
      role === "super_admin" ||
      role === "admin"
    ) {
      navigate("/admin", {
        replace: true,
      });

      return;
    }

    // Finance accounts.

    if (role === "finance") {
      navigate("/finance", {
        replace: true,
      });

      return;
    }

    // Events accounts retain their existing destination.

    if (role === "events") {
      navigate("/events", {
        replace: true,
      });

      return;
    }

    // Check whether the account holder
    // has an active leadership appointment.

    const isActiveLeader =
      await checkLeadershipStatus();

    if (isActiveLeader) {
      navigate("/workspace/leadership", {
        replace: true,
      });

      return;
    }

    // Ordinary members and users without
    // an active leadership record.

    navigate("/dashboard", {
      replace: true,
    });
  };

  /* ==========================================
     LOGIN
  ========================================== */

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError("");

    if (!identifier.trim()) {
      setError(
        "Please enter your email address or phone number."
      );
      return;
    }

    if (!password.trim()) {
      setError("Please enter your password.");
      return;
    }

    try {
      setLoading(true);

      const result = await login({
        identifier: identifier.trim(),
        password,
      });

      const user = result?.user;

      if (!user) {
        throw new Error(
          "Login was successful, but user information was not returned."
        );
      }

      await redirectUserByRole(user);

    } catch (err) {
      console.error("Login error:", err);

      setError(
        err?.response?.data?.message ||
          err?.message ||
          "Invalid email/phone number or password."
      );

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-form-container">
      <form
        className="login-form"
        onSubmit={handleSubmit}
      >
        {/* Identifier */}

        <div className="form-group">
          <label>
            Email Address or Phone Number
          </label>

          <input
            type="text"
            value={identifier}
            placeholder="member@email.com or 0712345678"
            onChange={(e) =>
              setIdentifier(e.target.value)
            }
            autoComplete="username"
          />
        </div>

        {/* Password */}

        <div className="form-group">
          <label>Password</label>

          <input
            type={
              showPassword
                ? "text"
                : "password"
            }
            value={password}
            placeholder="Enter your password"
            onChange={(e) =>
              setPassword(e.target.value)
            }
            autoComplete="current-password"
          />
        </div>

        {/* Show Password */}

        <div className="checkbox-row">
          <label>
            <input
              type="checkbox"
              checked={showPassword}
              onChange={() =>
                setShowPassword(
                  (previous) => !previous
                )
              }
            />

            Show Password
          </label>
        </div>

        {/* Error */}

        {error && (
          <div className="form-error">
            {error}
          </div>
        )}

        {/* Login Button */}

        <button
          type="submit"
          className="btn-primary"
          disabled={loading}
        >
          {loading
            ? "Signing In..."
            : "Login"}
        </button>
      </form>

      {/* Links */}

      <div className="login-links">
        <Link to="/forgot-password">
          Forgot Password?
        </Link>

        <Link to="/activate-membership">
          Activate Membership
        </Link>
      </div>
    </div>
  );
}

export default LoginForm;
