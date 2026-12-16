import { useEffect, useState } from "react";
import { IconAmbulance, IconBlood, IconHospital, IconHeart, IconSiren } from "./Icons.jsx";
import "./LiveActivityFeed.css";

// Simulated live event stream. In a real deployment these would come from
// the same request/dispatch data that powers the Hospital/Ambulance/Blood
// Bank dashboards — this component just proves the UI can present that
// kind of feed, cycling on an interval so the landing page never looks
// static or "finished sitting there."
const EVENTS = [
  { Icon: IconAmbulance, text: "Example: available ambulance identified", tag: "Demo scenario" },
  { Icon: IconBlood, text: "Example: blood group checked against sample stock", tag: "Demo scenario" },
  { Icon: IconHospital, text: "Example: suitable bed found in sample data", tag: "Demo scenario" },
  { Icon: IconHeart, text: "Example: eligible donor recall candidate identified", tag: "Demo scenario" },
  { Icon: IconSiren, text: "Example: multi-resource SOS workflow created", tag: "Demo scenario" },
];

function LiveActivityFeed() {
  const [index, setIndex] = useState(0);

  useEffect(() => {
    const id = setInterval(() => {
      setIndex((prev) => (prev + 1) % EVENTS.length);
    }, 2800);
    return () => clearInterval(id);
  }, []);

  const { Icon, text, tag } = EVENTS[index];

  return (
    <div className="live-feed">
      <span className="live-feed-dot" aria-hidden="true" />
      <span className="live-feed-label">DEMO</span>

      <span key={index} className="live-feed-item">
        <Icon className="live-feed-icon" />
        <span className="live-feed-tag">{tag}</span>
        <span className="live-feed-text">{text}</span>
      </span>
    </div>
  );
}

export default LiveActivityFeed;
