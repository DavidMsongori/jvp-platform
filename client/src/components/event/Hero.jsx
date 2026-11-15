import {
  CalendarDays,
  MapPin,
  Search,
  Users,
} from "lucide-react";

import "./Hero.css";
import CoastRegionMap from "./CoastRegionMap";

const Hero = ({
  search = "",
  statistics = {},
  onSearch,
}) => {
  const {
    totalEvents = 0,
    upcomingEvents = 0,
    featuredEvents = 0,
  } = statistics;

  return (
    <section className="events-hero">
      <CoastRegionMap />

      <div className="events-hero__container">
        <div className="events-hero__content">

          <h1>
            Connect. Participate.
            <span> Make an Impact.</span>
          </h1>

          <p>
            Discover youth forums, trainings, summits,
            workshops and community activities happening
            across the Coast Region.
          </p>

          {/* EVENT STATISTICS */}
          <div className="events-hero__stats">

            <div className="events-hero-stat">
              <div className="events-hero-stat__icon">
                <CalendarDays size={16} />
              </div>

              <div className="events-hero-stat__details">
                <strong>{totalEvents}</strong>
                <span>Published Events</span>
              </div>
            </div>

            <div className="events-hero-stat">
              <div className="events-hero-stat__icon">
                <Users size={16} />
              </div>

              <div className="events-hero-stat__details">
                <strong>{upcomingEvents}</strong>
                <span>Upcoming</span>
              </div>
            </div>

            <div className="events-hero-stat">
              <div className="events-hero-stat__icon">
                <MapPin size={16} />
              </div>

              <div className="events-hero-stat__details">
                <strong>{featuredEvents}</strong>
                <span>Featured</span>
              </div>
            </div>

          </div>

        </div>
      </div>
    </section>
  );
};

export default Hero;