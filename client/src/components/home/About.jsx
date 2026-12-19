
import { Link } from "react-router-dom";
import { ArrowRight } from "lucide-react";

import "./About.css";

import about1 from "../../assets/about/about1.webp";
import about2 from "../../assets/about/about2.webp";
import about3 from "../../assets/about/about3.webp";
import about4 from "../../assets/about/about4.webp";

const focusAreas = [
  {
    image: about1,
    title: "Youth Leadership",
    description: "Building confident and responsible young leaders.",
    alt: "Young people participating in leadership activities",
  },
  {
    image: about2,
    title: "Climate Action",
    description: "Supporting youth-led environmental action.",
    alt: "Young people taking part in environmental activities",
  },
  {
    image: about3,
    title: "Innovation",
    description: "Creating pathways for ideas and enterprise.",
    alt: "Young people collaborating and sharing ideas",
  },
  {
    image: about4,
    title: "Blue Economy",
    description: "Unlocking opportunities along our coast.",
    alt: "Coastal youth participating in community activities",
  },
];

function About() {
  return (
    <section className="home-about" id="about">
      <div className="home-about__container">

        {/* SECTION INTRODUCTION */}
        <div className="home-about__content">

          <span className="home-about__eyebrow">
            WHO WE ARE
          </span>

          <h2>
            A collective voice for the
            <span> young people of the Coast.</span>
          </h2>

          <p className="home-about__lead">
            Jumuiya ya Vijana wa Pwani (JVP) is a regional youth
            movement bringing together young people across
            Mombasa, Kilifi, Kwale, Lamu, Tana River and Taita Taveta.
          </p>

        </div>

        {/* OUR FOCUS AREAS */}
        <div className="home-about__focus">

          {focusAreas.map((item) => (
            <article
              className="home-about__focus-item"
              key={item.title}
            >
              <div className="home-about__focus-image">
                <img
                  src={item.image}
                  alt={item.alt}
                  loading="lazy"
                />
              </div>

              <div className="home-about__focus-details">
                <h3>{item.title}</h3>
                <p>{item.description}</p>
              </div>
            </article>
          ))}

        </div>

        {/* DISCOVER JVP */}
        <div className="home-about__action">
          <Link
            to="/about"
            className="home-about__button"
          >
            Discover JVP
            <ArrowRight size={17} />
          </Link>
        </div>

      </div>
    </section>
  );
}

export default About;

