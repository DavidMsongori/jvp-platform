
import { Link } from "react-router-dom";
import { ArrowRight, MapPin } from "lucide-react";

import "./WhoWeAre.css";

import about1 from "../../assets/about/about1.jpg";
import about2 from "../../assets/about/about2.jpg";
import about3 from "../../assets/about/about3.jpg";
import about4 from "../../assets/about/about4.jpg";

const focusAreas = [
  {
    title: "Youth Leadership",
    description: "Developing confident, responsible and visionary young leaders.",
    image: about1,
    alt: "Coastal youth participating in a JVP activity",
  },
  {
    title: "Entrepreneurship",
    description: "Creating opportunities for youth enterprise and economic growth.",
    image: about2,
    alt: "Young people engaged in a community activity",
  },
  {
    title: "Climate Action",
    description: "Supporting young people to protect and sustain our environment.",
    image: about3,
    alt: "JVP youth participating in a leadership activity",
  },
  {
    title: "Blue Economy",
    description: "Unlocking opportunities in our coastal and marine resources.",
    image: about4,
    alt: "Coastal youth working together",
  },
];

function WhoWeAre() {
  return (
    <section className="who-we-are">
      <div className="who-container">

        {/* SECTION INTRODUCTION */}
        <div className="who-content">

          <span className="who-eyebrow">
            WHO WE ARE
          </span>

          <h2>
            One movement.
            <span> Six counties.</span>
            <br />
            A shared future.
          </h2>

          <p className="who-lead">
            We create opportunities for young people
            to lead, innovate, build livelihoods and
            contribute to the development of their
            communities.
          </p>

        </div>

        {/* FOCUS AREAS WITH IMAGES */}
        <div className="who-focus">
          {focusAreas.map((item) => (
            <div className="who-focus__item" key={item.title}>

              <div className="who-focus__image">
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                />
              </div>

              <h3>{item.title}</h3>

              <p>{item.description}</p>

            </div>
          ))}
        </div>

        {/* ACTION */}
        <div className="who-action">
          <Link to="/register" className="who-button">
            Join the Movement
            <ArrowRight size={15} />
          </Link>
        </div>

      </div>
    </section>
  );
}

export default WhoWeAre;
