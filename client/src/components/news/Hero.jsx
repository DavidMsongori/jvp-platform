
import { Link } from "react-router-dom";
import { ArrowRight, Newspaper } from "lucide-react";

import "./Hero.css";
import CoastRegionMap from "./CoastRegionMap";

function Hero() {
  return (
    <section className="news-hero">
      {/* Coast Region map watermark */}
      <CoastRegionMap />

      {/* Main hero content */}
      <div className="news-hero__container">
        <div className="news-hero__content">

          <div className="news-hero__eyebrow">
            <Newspaper size={13} />
            <span>JVP NEWSROOM</span>
          </div>

          <h1>
            News &amp;
            <span> Stories.</span>
          </h1>

          <p>
            Stay informed about JVP programmes, leadership,
            opportunities, announcements and stories from
            young people across the Coast Region.
          </p>

          <Link
            to="/events"
            className="news-hero__action"
          >
            <span>Explore Our Events</span>
            <ArrowRight size={15} />
          </Link>

        </div>
      </div>
    </section>
  );
}

export default Hero;
