
import {
  ArrowRight,
  LogIn,
  Users,
} from "lucide-react";
import { Link } from "react-router-dom";

import "./JoinMovement.css";

function JoinMovement() {
  return (
    <section className="join-movement">
      <div className="join-movement__container">
        <div className="join-movement__content">
          <span className="join-movement__eyebrow">
            JOIN THE MOVEMENT
          </span>

          <h2>
            Your voice belongs
            <span> in the movement.</span>
          </h2>

          <p>
            Join young people across the Coast who are
            leading, creating opportunities, building
            communities and shaping a better future.
          </p>
        </div>

        <div className="join-movement__actions">
          <Link
            to="/register"
            className="join-movement__primary"
          >
            <Users size={17} />
            Become a Member
            <ArrowRight size={16} />
          </Link>

          <Link
            to="/login"
            className="join-movement__secondary"
          >
            <LogIn size={16} />
            Member Login
          </Link>
        </div>
      </div>

      <div className="join-movement__footer">
        <span>One Movement</span>
        <span className="join-movement__dot" />
        <span>Six Coastal Counties</span>
        <span className="join-movement__dot" />
        <span>One Shared Future</span>
      </div>
    </section>
  );
}

export default JoinMovement;
