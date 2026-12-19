
import {
  ArrowRight,
  Users,
  LogIn,
  MapPin,
} from "lucide-react";
import { Link } from "react-router-dom";

import "./CTA.css";

const coastCounties = [
  "Mombasa",
  "Kwale",
  "Kilifi",
  "Tana River",
  "Lamu",
  "Taita Taveta",
];

function CTA() {
  return (
    <section className="home-cta">
      <div className="home-cta__container">

        <div className="home-cta__content">
          <span className="home-cta__eyebrow">
            JOIN THE MOVEMENT
          </span>

          <h2>
            Your voice can help shape
            <span> the future of the Coast.</span>
          </h2>

          <p>
            Join a growing community of young people working
            together for stronger leadership, opportunity,
            innovation and sustainable development.
          </p>
        </div>

        <div className="home-cta__actions">
          <Link
            to="/register"
            className="home-cta__primary"
          >
            <Users size={18} />
            Join JVP
            <ArrowRight size={16} />
          </Link>

          <Link
            to="/login"
            className="home-cta__secondary"
          >
            <LogIn size={16} />
            Member Login
          </Link>
        </div>

      </div>

      <div className="home-cta__bottom">
        <span className="home-cta__bottom-label">
          <MapPin size={14} />
          SERVING COASTAL KENYA
        </span>

        <span className="home-cta__separator" />

        {coastCounties.map((county) => (
          <span
            className="home-cta__county"
            key={county}
          >
            {county}
          </span>
        ))}
      </div>
    </section>
  );
}

export default CTA;
