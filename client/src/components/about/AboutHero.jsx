
import { ChevronRight, Users } from "lucide-react";
import { Link } from "react-router-dom";

import "./AboutHero.css";

function AboutHero() {
  return (
    <section className="about-hero">
      <div className="about-hero__container">
        <div className="about-hero__content">

          <div className="about-hero__eyebrow">
            <Users size={14} />
            <span>ABOUT JVP</span>
          </div>

          <h1>
            Empowering Coastal Youth.
            <span> Shaping Our Future.</span>
          </h1>

          <p>
            Jumuiya ya Vijana wa Pwani (JVP) brings
            young people across Kenya's Coast together
            to lead, connect, create opportunities and
            drive meaningful change.
          </p>

          <div className="about-hero__breadcrumb">
            <Link to="/">Home</Link>
            <ChevronRight size={14} />
            <span>About JVP</span>
          </div>

        </div>
      </div>
    </section>
  );
}

export default AboutHero;
