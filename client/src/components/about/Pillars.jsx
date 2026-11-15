
import "./Pillars.css";

import about1 from "../../assets/about/about1.jpg";
import about2 from "../../assets/about/about2.jpg";
import about3 from "../../assets/about/about3.jpg";
import about4 from "../../assets/about/about4.jpg";

const pillars = [
  {
    number: "01",
    title: "Youth Leadership",
    description:
      "Developing ethical, confident and transformative young leaders.",
    image: about1,
  },
  {
    number: "02",
    title: "Education & Skills",
    description:
      "Creating pathways for learning, mentorship and practical skills.",
    image: about2,
  },
  {
    number: "03",
    title: "Entrepreneurship",
    description:
      "Supporting youth enterprise, innovation and economic opportunity.",
    image: about3,
  },
  {
    number: "04",
    title: "Blue Economy",
    description:
      "Unlocking opportunities across fisheries, marine resources and tourism.",
    image: about4,
  },
  {
    number: "05",
    title: "Climate Action",
    description:
      "Advancing conservation, climate resilience and environmental action.",
    image: about2,
  },
  {
    number: "06",
    title: "Innovation & Technology",
    description:
      "Promoting digital inclusion, technology and youth-led innovation.",
    image: about3,
  },
  {
    number: "07",
    title: "Civic Engagement",
    description:
      "Strengthening advocacy, governance, volunteerism and participation.",
    image: about1,
  },
  {
    number: "08",
    title: "Partnerships",
    description:
      "Connecting young people with strategic opportunities and partners.",
    image: about4,
  },
];

function Pillars() {
  return (
    <section className="pillars">
      <div className="pillars-container">

        {/* Section Introduction */}
        <div className="pillars-header">
          <span className="pillars-eyebrow">
            WHAT DRIVES US
          </span>

          <h2>
            Our pillars for
            <span> youth transformation.</span>
          </h2>

          <p>
            Our work is focused on creating the leadership,
            skills, opportunities and connections young
            people need to thrive.
          </p>
        </div>

        {/* Pillars Grid */}
        <div className="pillars-grid">
          {pillars.map((pillar) => (
            <article
              className="pillar-card"
              key={pillar.number}
            >
              <div className="pillar-image-wrapper">
                <img
                  src={pillar.image}
                  alt={pillar.title}
                  className="pillar-image"
                  loading="lazy"
                />
                <span className="pillar-number">
                  {pillar.number}
                </span>
              </div>

              <div className="pillar-content">
                <h3>{pillar.title}</h3>
                <p>{pillar.description}</p>
              </div>
            </article>
          ))}
        </div>

      </div>
    </section>
  );
}

export default Pillars;
