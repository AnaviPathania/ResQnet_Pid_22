import { Link } from 'react-router-dom';
import './Footer.css';

const QUICK_LINKS = [
  { path: '/', label: 'Home' },
  { path: '/about', label: 'About' },
  { path: '/contact', label: 'Contact' },
  { path: '/emergency/sos', label: 'Emergency SOS' },
];

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer__grid">
        <section className="footer__col" aria-labelledby="footer-brand-heading">
          <h2 id="footer-brand-heading" className="footer__brand">
            <span className="footer__brand-mark" aria-hidden="true">+</span> ResQnet
          </h2>
          <p className="footer__blurb">
            A student-built prototype exploring coordinated access to sample hospital,
            blood-bank and ambulance resources.
          </p>
        </section>
        <section className="footer__col" aria-labelledby="footer-links-heading">
          <h3 id="footer-links-heading" className="footer__heading">Quick links</h3>
          <ul className="footer__list">
            {QUICK_LINKS.map(({ path, label }) => (
              <li key={path}><Link to={path} className="footer__link">{label}</Link></li>
            ))}
          </ul>
        </section>
        <section className="footer__col" aria-labelledby="footer-helpline-heading">
          <h3 id="footer-helpline-heading" className="footer__heading">Emergency information</h3>
          <address className="footer__helpline">
            <p><span className="footer__service">National Emergency Number (India)</span><a href="tel:112" className="footer__number">112</a></p>
          </address>
          <p className="footer__status">ResQnet is a demo prototype and does not operate a live helpline or dispatch service.</p>
        </section>
      </div>
      <div className="footer__bottom">
        <p>&copy; {new Date().getFullYear()} ResQnet. Built for academic evaluation.</p>
        <p className="footer__credit">For real emergencies, contact emergency services directly.</p>
      </div>
    </footer>
  );
}
