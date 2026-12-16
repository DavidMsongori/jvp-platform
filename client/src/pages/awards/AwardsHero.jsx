import { ArrowRight, ChevronRight } from "lucide-react";

import CoastRegionMap from "../../components/home/CoastRegionMap";

import "./AwardsHero.css";

function AwardsHero() {
  return (
    <section className="awards-hero">

      {/* Coast Region map watermark */}
      <CoastRegionMap />

      {/* Main hero content */}
      <div className="awards-hero__container">

        <div className="awards-hero__content">

          <span className="awards-hero__eyebrow">
            JVP COASTAL YOUTH EXCELLENCE AWARDS
          </span>

          <h1>
            Celebrating Leadership.
            <span> Recognising Impact.</span>
          </h1>

          <p className="awards-hero__lead">
            Recognising outstanding young people making a
            difference across Kenya's six coastal counties
            through leadership, service, innovation and
            community impact.
          </p>

          {/* Event information */}
          <div className="awards-hero__event">
            <span className="awards-hero__event-dot" />

            <span>
              JVP @ 1 Anniversary
            </span>

            <span className="awards-hero__event-divider">
              ·
            </span>

            <span>
             January 2027
            </span>

            <span className="awards-hero__event-divider">
              ·
            </span>

            <span>
              Kilifi County
            </span>
          </div>

          {/* Action buttons */}
          <div className="awards-hero__actions">

            <a
              href="#published-awards"
              className="awards-hero__primary"
            >
              Explore Awards
              <ArrowRight size={16} />
            </a>

            <a
              href="#published-awards"
              className="awards-hero__secondary"
            >
              View Award Categories
              <ChevronRight size={15} />
            </a>

          </div>

          {/* Recognition statement */}
          <div className="awards-hero__statement">
            <span className="awards-hero__statement-line" />

            <p>
              Honouring the young people shaping the future
              of our coastal communities.
            </p>

            <span className="awards-hero__statement-line" />
          </div>

        </div>

      </div>

    </section>
  );
}

export default AwardsHero;