import { useState } from 'react';
import { Link } from 'react-router-dom';
import useScrollReveal from '../../utils/useScrollReveal.js';
import LiveActivityFeed from '../../components/LiveActivityFeed.jsx';
import {
  IconAmbulance,
  IconBlood,
  IconHospital,
  IconHeart,
  IconSiren,
  IconLocation,
  IconShield,
  IconPulse,
} from '../../components/Icons.jsx';
import './LandingPage.css';

const LandingPage = () => {
  const [openFaq, setOpenFaq] = useState(null);
  useScrollReveal();

  const toggleFaq = (index) => {
    setOpenFaq(openFaq === index ? null : index);
  };

  return (
    <div className="landing-container">
      {/* ---------- Hero ---------- */}
      <section className="hero">
        <div className="hero-blob hero-blob-1" aria-hidden="true" />
        <div className="hero-blob hero-blob-2" aria-hidden="true" />
        <div className="hero-grid" aria-hidden="true" />

        <div className="hero-badge">
          <IconPulse className="hero-badge-icon" />
          Emergency Coordination Prototype
        </div>

        <h1>
          Every Second Counts.
          <br />
          <span className="hero-highlight">We Help You Move Fast.</span>
        </h1>

        <p>
          ResQnet brings hospital beds, blood-bank stock and ambulance availability into one coordinated emergency workflow. Explore the interactive prototype powered by sample resource data.
        </p>

        <LiveActivityFeed />

        {/* A little motion that reinforces "help is already moving" — an
            ambulance driving along a dashed road line, looping forever. */}
        <div className="hero-road" aria-hidden="true">
          <IconAmbulance className="hero-ambulance" />
        </div>

        <div className="hero-buttons">
          <Link to="/emergency" className="hero-btn hero-btn-primary">
            <span className="hero-btn-ring" aria-hidden="true" />
            <IconSiren className="hero-btn-icon" />
            Request SOS
          </Link>
          <Link to="/about" className="hero-btn hero-btn-outline">
            Learn More
          </Link>
        </div>

        <div className="hero-stats">
          <div className="hero-stat">
            <strong>3</strong>
            <span>Resource categories</span>
          </div>
          <div className="hero-stat">
            <strong>1</strong>
            <span>Coordinated SOS flow</span>
          </div>
          <div className="hero-stat">
            <strong>3</strong>
            <span>Resource types coordinated</span>
          </div>
          <div className="hero-stat">
            <strong>Demo</strong>
            <span>Sample-data prototype</span>
          </div>
        </div>
      </section>

      {/* ---------- Services ---------- */}
      <section className="services">
        <p className="section-label">WHAT WE OFFER</p>
        <h2>Our Core Services</h2>
        <div className="services-grid">
          <div className="service-card reveal">
            <div className="service-icon service-icon-red">
              <IconAmbulance className="service-icon-svg" />
            </div>
            <h3>Ambulance Dispatch</h3>
            <p>Find available sample ambulances and view illustrative response estimates.</p>
          </div>
          <div className="service-card reveal">
            <div className="service-icon service-icon-crimson">
              <IconBlood className="service-icon-svg" />
            </div>
            <h3>Blood Bank Sync</h3>
            <p>Check sample blood-bank stock by blood group and required units.</p>
          </div>
          <div className="service-card reveal">
            <div className="service-icon service-icon-teal">
              <IconHospital className="service-icon-svg" />
            </div>
            <h3>Hospital Beds</h3>
            <p>Sample availability for ICU and general beds in nearby facilities.</p>
          </div>
          <div className="service-card reveal">
            <div className="service-icon service-icon-amber">
              <IconHeart className="service-icon-svg" />
            </div>
            <h3>Donor Network</h3>
            <p>Explore donor eligibility, shortage awareness and recall workflows.</p>
          </div>
        </div>
      </section>

      {/* ---------- How it works ---------- */}
      <section className="how-it-works">
        <p className="section-label">THE PROCESS</p>
        <h2>How It Works</h2>
        <div className="steps-grid">
          <div className="step reveal">
            <div className="step-number">
              <IconLocation className="step-icon" />
            </div>
            <h3>Share Your Location</h3>
            <p>Tell us your area so we can find help closest to you first.</p>
          </div>
          <div className="step-connector reveal" aria-hidden="true" />
          <div className="step reveal">
            <div className="step-number">
              <IconHospital className="step-icon" />
            </div>
            <h3>Find What You Need</h3>
            <p>Search beds, blood, or an ambulance — or trigger the full SOS chain.</p>
          </div>
          <div className="step-connector reveal" aria-hidden="true" />
          <div className="step reveal">
            <div className="step-number">
              <IconShield className="step-icon" />
            </div>
            <h3>Get Connected</h3>
            <p>Follow the saved request status through the prototype workflow.</p>
          </div>
        </div>
      </section>

      {/* ---------- FAQ ---------- */}
      <section className="faq">
        <p className="section-label">GOT QUESTIONS?</p>
        <h2>Frequently Asked Questions</h2>

        <div className="faq-item">
          <button className="faq-question" onClick={() => toggleFaq(1)}>
            How does the prototype estimate response?
            <span className={openFaq === 1 ? "faq-icon faq-icon-open" : "faq-icon"}>+</span>
          </button>
          <div className={openFaq === 1 ? "faq-answer-wrap faq-answer-wrap-open" : "faq-answer-wrap"}>
            <p className="faq-answer">The prototype ranks available sample vehicles by estimated proximity. Real dispatch requires connected ambulance providers.</p>
          </div>
        </div>

        <div className="faq-item">
          <button className="faq-question" onClick={() => toggleFaq(2)}>
            Is this platform free to use?
            <span className={openFaq === 2 ? "faq-icon faq-icon-open" : "faq-icon"}>+</span>
          </button>
          <div className={openFaq === 2 ? "faq-answer-wrap faq-answer-wrap-open" : "faq-answer-wrap"}>
            <p className="faq-answer">Yes, emergency SOS requests and blood search services are completely free.</p>
          </div>
        </div>
      </section>

      {/* ---------- Final CTA ---------- */}
      <section className="cta-banner reveal">
        <IconSiren className="cta-banner-icon" />
        <h2>In a medical emergency right now?</h2>
        <p>Don't wait — start your SOS request and we'll coordinate help immediately.</p>
        <Link to="/emergency" className="hero-btn hero-btn-primary">
          <span className="hero-btn-ring" aria-hidden="true" />
          <IconSiren className="hero-btn-icon" />
          Request SOS Now
        </Link>
      </section>
    </div>
  );
};

export default LandingPage;
