import { useEffect, useState } from "react";
import { IconHeart, IconAmbulance } from "./Icons.jsx";
import "./IntroSplash.css";

const SESSION_KEY = "resqnet-intro-seen";
const AUTO_DISMISS_MS = 2600;

// Shown once per browser SESSION (sessionStorage, not localStorage) so a
// visitor sees it on their first load of the app, but not on every single
// route change, and sees it again if they close the tab and come back later.
function IntroSplash({ onDone }) {
  const [isLeaving, setIsLeaving] = useState(false);

  useEffect(() => {
    const timer = setTimeout(() => finish(), AUTO_DISMISS_MS);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function finish() {
    setIsLeaving(true);
    // Wait for the fade-out transition to finish before unmounting, so it
    // doesn't just vanish mid-animation.
    setTimeout(() => {
      window.sessionStorage.setItem(SESSION_KEY, "true");
      onDone();
    }, 450);
  }

  return (
    <div
      className={`intro-splash ${isLeaving ? "intro-splash--leaving" : ""}`}
      role="dialog"
      aria-label="ResQnet loading"
      onClick={finish}
    >
      <div className="intro-splash__glow" aria-hidden="true" />

      <div className="intro-splash__logo">
        <IconHeart className="intro-splash__heart" />
      </div>

      <h1 className="intro-splash__title">
        Res<span>Q</span>net
      </h1>

      <p className="intro-splash__tagline">Coordinating care when every second counts</p>

      {/* Heartbeat / EKG line — draws itself in using stroke-dasharray */}
      <svg className="intro-splash__ekg" viewBox="0 0 300 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0 30 L60 30 L75 8 L90 52 L105 30 L300 30" />
      </svg>

      {/* Ambulance driving across beneath the heartbeat line */}
      <div className="intro-splash__road" aria-hidden="true">
        <IconAmbulance className="intro-splash__ambulance" />
      </div>

      <span className="intro-splash__hint">Click anywhere to continue</span>
    </div>
  );
}

export default IntroSplash;
