import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowRight,
  BookOpen,
  CalendarDays,
  CheckCircle2,
  ChevronDown,
  Handshake,
  HeartHandshake,
  Landmark,
  MapPin,
  Megaphone,
  Palette,
  ShieldCheck,
  Trophy,
  Users,
  GraduationCap,
  Target,
  Globe2,
} from "lucide-react";

import Navbar from "../../components/layout/Navbar";
import Footer from "../../components/layout/Footer";
import "./Programmes2027.css";

const counties = [
  "Mombasa",
  "Kilifi",
  "Kwale",
  "Tana River",
  "Lamu",
  "Taita Taveta",
];

const programmes = [
  {
    number: "01",
    name: "JVP Elimu Initiative",
    theme: "Education, mentorship and opportunity",
    description:
      "Expanding access to guidance, educational opportunity and career pathways for young people across the Coast region.",
    icon: GraduationCap,
    activities: [
      "High-school mentorship and career guidance",
      "Education Support Fund for university and TVET students, subject to available funding",
      "JVP Education and Career Forum",
    ],
    outcome: "More informed learners and stronger pathways into education and work.",
  },
  {
    number: "02",
    name: "JVP Vijana Sauti",
    theme: "Democracy, leadership and public accountability",
    description:
      "Creating constructive spaces for young people to engage with public issues, understand civic responsibilities and contribute to accountable leadership.",
    icon: Megaphone,
    activities: [
      "Six county Youth Barazas",
      "Non-partisan civic and voter education",
      "Youth peace and responsible citizenship campaign",
      "Post-election youth accountability dialogues",
    ],
    outcome: "Informed, peaceful and meaningfully engaged young citizens.",
  },
  {
    number: "03",
    name: "JVP Pwani Talent and Creative Economy Initiative",
    theme: "Talent, sports, culture and enterprise",
    description:
      "Celebrating coastal identity and supporting young people to express their talent, build networks and explore opportunities in the creative economy.",
    icon: Trophy,
    activities: [
      "Mr & Miss Pwani – The Coastal Youth Ambassadors",
      "Pwani Inter-County Cup featuring six county teams",
      "Pwani Creative Economy Exhibition",
    ],
    outcome: "Greater visibility for coastal talent, culture and youth enterprise.",
  },
];

const calendar = [
  { month: "January", items: ["JVP Annual Members’ Convention", "2027 Programme Launch"] },
  { month: "February", items: ["Pwani Youth Baraza – Mombasa", "Pwani Youth Baraza – Kilifi"] },
  { month: "March", items: ["Pwani Youth Baraza – Kwale", "Pwani Youth Baraza – Tana River", "Pwani Inter-County Cup group stages"] },
  { month: "April", items: ["Pwani Youth Baraza – Lamu", "Pwani Youth Baraza – Taita Taveta", "Pwani Inter-County Cup semifinals and final"] },
  { month: "May", items: ["Pwani Regional Youth Democracy and Leadership Forum"] },
  { month: "June", items: ["High School Mentorship Programme", "Education Support Fund activities"] },
  { month: "July", items: ["Pwani Vijana Wanashiriki civic education campaign"] },
  { month: "August", items: ["Youth Peace and Responsible Citizenship Campaign"] },
  { month: "September", items: ["Post-Election Youth Accountability Dialogues", "Mr & Miss Pwani auditions"] },
  { month: "October", items: ["Pwani Creative Economy Exhibition", "Mr & Miss Pwani Boot Camp"] },
  { month: "November", items: ["Mr & Miss Pwani Grand Finale", "JVP Education and Career Forum"] },
  { month: "December", items: ["JVP Annual General Assembly", "2027 Impact Review"] },
];

const impactTargets = [
  { value: "6", label: "County chapters", icon: MapPin },
  { value: "12", label: "Secondary schools targeted for mentorship", icon: BookOpen },
  { value: "1,200", label: "Students targeted for mentorship", icon: Users },
  { value: "20–30", label: "Potential education support beneficiaries", icon: GraduationCap },
  { value: "6", label: "County Youth Barazas", icon: Landmark },
  { value: "10,000", label: "Digital reach target", icon: Globe2 },
  { value: "6", label: "Teams in the Inter-County Cup", icon: Trophy },
  { value: "60", label: "Creatives targeted for showcasing", icon: Palette },
];

function Programmes2027() {
  const [activeMonth, setActiveMonth] = useState("January");

  const selectedMonth = useMemo(
    () => calendar.find((item) => item.month === activeMonth) || calendar[0],
    [activeMonth]
  );

  return (
    <>
      <Navbar />

      <main className="jvp-2027">
        <section className="jvp27-hero">
          <div className="jvp27-hero__pattern" aria-hidden="true" />
          <div className="jvp27-container jvp27-hero__inner">
            <div className="jvp27-hero__copy">
              <span className="jvp27-eyebrow"><span /> JUMUIYA YA VIJANA WA PWANI</span>
              <p className="jvp27-kicker">2027 PROGRAMMES &amp; PARTNERSHIP FRAMEWORK</p>
              <h1>Empowering Youth.<br /><em>Transforming Communities.</em></h1>
              <p className="jvp27-hero__lead">
                A regional programme agenda to expand educational opportunity,
                strengthen democratic participation and unlock the talent and
                creative potential of young people across Kenya’s Coast region.
              </p>
              <div className="jvp27-hero__actions">
                <a className="jvp27-button jvp27-button--gold" href="#our-programmes">
                  Explore our programmes <ArrowRight size={17} />
                </a>
                <a className="jvp27-button jvp27-button--outline" href="#partnership">
                  Partner with JVP <Handshake size={17} />
                </a>
              </div>
              <div className="jvp27-hero__motto">
                <span>OUR MOTTO</span>
                One Region. One Generation. A Shared Future.
              </div>
            </div>

            <div className="jvp27-hero__visual" aria-label="JVP 2027 programme themes">
              <div className="jvp27-orbit jvp27-orbit--one" />
              <div className="jvp27-orbit jvp27-orbit--two" />
              <div className="jvp27-visual-card">
                <div className="jvp27-visual-card__top">
                  <span>JVP</span><span>2027</span>
                </div>
                <div className="jvp27-visual-card__mark">PWANI</div>
                <div className="jvp27-visual-card__bottom">
                  <span>EDUCATION</span><i />
                  <span>DEMOCRACY</span><i />
                  <span>TALENT</span>
                </div>
              </div>
              <div className="jvp27-floating jvp27-floating--top"><GraduationCap size={20} /> Opportunity</div>
              <div className="jvp27-floating jvp27-floating--bottom"><Users size={20} /> Participation</div>
            </div>
          </div>
          <a className="jvp27-scroll" href="#overview">Discover the 2027 agenda <ArrowDown size={15} /></a>
        </section>

        <section className="jvp27-overview jvp27-section" id="overview">
          <div className="jvp27-container jvp27-overview__grid">
            <div>
              <span className="jvp27-eyebrow jvp27-eyebrow--green">THE YEAR AHEAD</span>
              <h2>A shared agenda for a stronger Coast region.</h2>
            </div>
            <div className="jvp27-overview__text">
              <p>
                In 2027, JVP will focus on practical initiatives that respond to
                the opportunities and challenges facing young people in the six
                coastal counties. Our work will bring together communities,
                public institutions, civil society, education partners and the
                private sector.
              </p>
              <p>
                As Kenya approaches the 2027 General Election, JVP’s civic
                engagement work will remain non-partisan, peaceful and grounded
                in constitutional values. Activities will be aligned with
                applicable law and official electoral timelines.
              </p>
            </div>
          </div>
        </section>

        <section className="jvp27-programmes jvp27-section" id="our-programmes">
          <div className="jvp27-container">
            <div className="jvp27-section-heading">
              <div>
                <span className="jvp27-eyebrow jvp27-eyebrow--green">OUR THREE FLAGSHIP PROGRAMMES</span>
                <h2>Where we will focus our energy</h2>
              </div>
              <p>Three connected areas of work. One shared commitment to youth opportunity and community transformation.</p>
            </div>

            <div className="jvp27-programme-grid">
              {programmes.map((programme) => {
                const Icon = programme.icon;
                return (
                  <article className="jvp27-programme-card" key={programme.number}>
                    <div className="jvp27-programme-card__head">
                      <span className="jvp27-programme-card__number">{programme.number}</span>
                      <span className="jvp27-programme-card__icon"><Icon size={25} /></span>
                    </div>
                    <p className="jvp27-programme-card__theme">{programme.theme}</p>
                    <h3>{programme.name}</h3>
                    <p className="jvp27-programme-card__description">{programme.description}</p>
                    <div className="jvp27-programme-card__activities">
                      <strong>Key activities</strong>
                      <ul>
                        {programme.activities.map((activity) => (
                          <li key={activity}><CheckCircle2 size={15} />{activity}</li>
                        ))}
                      </ul>
                    </div>
                    <div className="jvp27-programme-card__outcome">
                      <Target size={17} />
                      <span>{programme.outcome}</span>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        <section className="jvp27-calendar jvp27-section" id="calendar">
          <div className="jvp27-container">
            <div className="jvp27-section-heading jvp27-section-heading--light">
              <div>
                <span className="jvp27-eyebrow jvp27-eyebrow--gold">2027 PROGRAMME CALENDAR</span>
                <h2>A year of action across the Coast</h2>
              </div>
              <p>Explore the proposed activities planned throughout the year. Dates and implementation details may be adjusted as partnerships and resources are confirmed.</p>
            </div>

            <div className="jvp27-calendar-panel">
              <div className="jvp27-month-list" role="tablist" aria-label="Select a month">
                {calendar.map((item, index) => (
                  <button
                    className={activeMonth === item.month ? "is-active" : ""}
                    key={item.month}
                    onClick={() => setActiveMonth(item.month)}
                    role="tab"
                    aria-selected={activeMonth === item.month}
                    aria-controls="jvp27-month-details"
                    id={`jvp27-tab-${index}`}
                    type="button"
                  >
                    <span>{String(index + 1).padStart(2, "0")}</span>{item.month}
                    <ChevronDown size={15} />
                  </button>
                ))}
              </div>
              <div className="jvp27-month-details" id="jvp27-month-details" role="tabpanel">
                <div className="jvp27-month-details__label"><CalendarDays size={18} /> 2027 / PROGRAMME SCHEDULE</div>
                <h3>{selectedMonth.month}</h3>
                <p className="jvp27-month-details__intro">Proposed programme activities</p>
                <div className="jvp27-event-list">
                  {selectedMonth.items.map((item, index) => (
                    <div className="jvp27-event" key={item}>
                      <span>{String(index + 1).padStart(2, "0")}</span>
                      <p>{item}</p>
                      <ArrowRight size={17} />
                    </div>
                  ))}
                </div>
                <div className="jvp27-calendar-note">
                  <ShieldCheck size={17} />
                  <span>Election-related engagements will be non-partisan and scheduled in line with official IEBC timelines and applicable legal requirements.</span>
                </div>
              </div>
            </div>
            <p className="jvp27-calendar-footnote">This is a planning calendar, not a confirmed event notice. Specific dates, venues and participation details will be communicated through official JVP channels.</p>
          </div>
        </section>

        <section className="jvp27-counties jvp27-section">
          <div className="jvp27-container jvp27-counties__inner">
            <div>
              <span className="jvp27-eyebrow jvp27-eyebrow--green">ONE REGION, SIX COUNTIES</span>
              <h2>Rooted in the Coast.<br />Connected across counties.</h2>
              <p>
                JVP’s regional approach brings young people together across
                county boundaries while creating space for local priorities,
                county-level leadership and shared regional action.
              </p>
            </div>
            <div className="jvp27-county-grid">
              {counties.map((county, index) => (
                <div className="jvp27-county" key={county}>
                  <span>0{index + 1}</span>
                  <MapPin size={17} />
                  <strong>{county}</strong>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="jvp27-impact jvp27-section">
          <div className="jvp27-container">
            <div className="jvp27-section-heading">
              <div>
                <span className="jvp27-eyebrow jvp27-eyebrow--green">OUR AMBITION</span>
                <h2>What we are working towards</h2>
              </div>
              <p>These are proposed 2027 planning targets. Delivery will depend on partnerships, available resources and programme implementation.</p>
            </div>
            <div className="jvp27-impact-grid">
              {impactTargets.map((target) => {
                const Icon = target.icon;
                return (
                  <div className="jvp27-impact-item" key={target.label}>
                    <span className="jvp27-impact-item__icon"><Icon size={20} /></span>
                    <strong>{target.value}</strong>
                    <p>{target.label}</p>
                  </div>
                );
              })}
            </div>
            <div className="jvp27-impact-footer">
              <span><CheckCircle2 size={17} /> Proposed targets for the 2027 programme year</span>
              <span>Progress will be tracked and reported through JVP programme reviews.</span>
            </div>
          </div>
        </section>

        <section className="jvp27-partnership jvp27-section" id="partnership">
          <div className="jvp27-container">
            <div className="jvp27-partnership__panel">
              <div className="jvp27-partnership__content">
                <span className="jvp27-eyebrow jvp27-eyebrow--gold">WORK WITH US</span>
                <h2>Partner with us.<br /><em>Invest in the next generation.</em></h2>
                <p>
                  JVP welcomes partnerships with development organisations,
                  public institutions, foundations, businesses, education
                  institutions and community actors who share our commitment
                  to youth empowerment and a stronger Coast region.
                </p>
                <div className="jvp27-partner-needs">
                  <span><HeartHandshake size={17} /> Programme funding</span>
                  <span><Users size={17} /> Technical support</span>
                  <span><Globe2 size={17} /> Institutional collaboration</span>
                </div>
                <a className="jvp27-button jvp27-button--gold" href="/contact">
                  Start a partnership conversation <ArrowRight size={17} />
                </a>
              </div>
              <div className="jvp27-partnership__side">
                <div className="jvp27-partnership__symbol"><Handshake size={48} /></div>
                <p>“One Region. One Generation. A Shared Future.”</p>
                <span>JUMUIYA YA VIJANA WA PWANI</span>
              </div>
            </div>
          </div>
        </section>

        <section className="jvp27-closing">
          <div className="jvp27-container">
            <span>JUMUIYA YA VIJANA WA PWANI</span>
            <h2>The future of the Coast is a shared responsibility.</h2>
            <p>Let’s create opportunities, strengthen communities and move forward together.</p>
            <a href="/contact">Connect with JVP <ArrowRight size={16} /></a>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}

export default Programmes2027;
