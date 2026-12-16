// (no default React import needed under the new JSX transform)
import './About.css';

const About = () => {
  return (
    <div className="about-container">
      {/* Hero Header */}
      <section className="about-hero">
        <h1>About ResQNet</h1>
        <p>Bridging the gap between emergency seekers and life-saving healthcare resources.</p>
      </section>

      {/* Mission & Vision */}
      <section className="about-section">
        <h2>Our Mission</h2>
        <p>
          ResQnet is a student-built prototype exploring how emergency seekers could coordinate
          hospital-bed availability, blood-bank stock and ambulance resources through one workflow.
          The current demonstration uses sample data and browser storage; real facility integrations
          would be required before operational deployment.
        </p>
      </section>

      <section className="stats-section">
        <div className="stat-card"><h3>3</h3><p>Resource categories in the demo</p></div>
        <div className="stat-card"><h3>1</h3><p>Coordinated SOS workflow</p></div>
        <div className="stat-card"><h3>Local</h3><p>Sample-data prototype</p></div>
      </section>

      {/* How It Works */}
      <section className="about-section">
        <h2>Key Platform Pillars</h2>
        <ul className="pillar-list">
          <li><strong>Coordinated requests:</strong> One request can check multiple required resource types.</li>
          <li><strong>Explainable matching:</strong> The prototype shows the availability and location factors behind its sample recommendations.</li>
          <li><strong>Unified access:</strong> A single entry point for the sample hospital, blood-bank and ambulance network.</li>
        </ul>
      </section>
    </div>
  );
};

export default About;