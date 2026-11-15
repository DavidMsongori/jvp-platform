
import { Link } from "react-router-dom";
import {
  ArrowRight,
  ChevronRight,
} from "lucide-react";

import {
  FaFacebookF,
  FaInstagram,
  FaWhatsapp,
} from "react-icons/fa";

import { FaXTwitter } from "react-icons/fa6";

import CoastRegionMap from "./CoastRegionMap";

import "./Hero.css";

// Only include social accounts with available links.
const socialLinks = [
  {
    label: "Facebook",
    icon: <FaFacebookF />,
    href: "https://www.facebook.com/profile.php?id=61582648195839",
  },
  {
    label: "Instagram",
    icon: <FaInstagram />,
    href: "https://www.instagram.com/jumuiya_ya_vijana_wa_pwani/",
  },
  {
    label: "X",
    icon: <FaXTwitter />,
    href: "https://x.com/vijanapwani001",
  },
  {
    label: "WhatsApp",
    icon: <FaWhatsapp />,
    href: "https://wa.me/254740504969",
  },
];

const impactStats = [
  {
    number: "50,000",
    label: "Youth Engaged",
  },
  {
    number: "6",
    label: "Counties",
  },
  {
    number: "5",
    label: "Focus Areas",
  },
  {
    number: "5+",
    label: "Programs",
  },
];

function Hero() {
  return (
    <section className="home-hero">

      {/* Coast Region map watermark */}
      <CoastRegionMap />

      {/* Main hero content */}
      <div className="home-hero__container">

        <div className="home-hero__content">

          <h1>
  Empowering <span>Coastal Youth.</span>
</h1>

          <p className="home-hero__lead">
            Building a generation of young leaders,
            entrepreneurs, innovators and changemakers
            shaping a stronger future for the Coast.
          </p>

          {/* Impact statistics */}
          <div className="home-hero__impact">
            {impactStats.map((stat) => (
              <div
                className="home-hero__impact-item"
                key={stat.label}
              >
                <strong>{stat.number}</strong>
                <span>{stat.label}</span>
              </div>
            ))}
          </div>

          {/* Main action buttons */}
          <div className="home-hero__actions">

            <Link
              to="/register"
              className="home-hero__primary"
            >
              Join JVP
              <ArrowRight size={16} />
            </Link>

            <Link
              to="/about"
              className="home-hero__secondary"
            >
              Discover JVP
              <ChevronRight size={15} />
            </Link>

          </div>

          {/* Centred social media links */}
          <div className="home-hero__social">

            <span className="home-hero__social-label">
              FOLLOW JVP
            </span>

            <div className="home-hero__social-links">
              {socialLinks.map((social) => (
                <a
                  key={social.label}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={social.label}
                  title={social.label}
                >
                  {social.icon}
                </a>
              ))}
            </div>

          </div>

        </div>

      </div>

    </section>
  );
}

export default Hero;
