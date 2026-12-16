import { useNavigate } from "react-router-dom";
import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import { hospitalsData } from "../../data/hospitals.js";
import { getEmergencyLocation } from "../../utils/emergencyFlow.js";
import "./FindBed.css";

function FindBed() {
  const navigate = useNavigate();
  const location = getEmergencyLocation();
  const supportedCity = location?.city === "Ludhiana";

  return (
    <div className="find-bed-page">
      <header className="resource-header">
        <div className="logo">
          ResQ<span>Net</span>
        </div>
        <span>EMERGENCY MODE</span>
      </header>

      <main className="find-bed-content">
        <p className="page-label">HOSPITAL RESOURCES</p>
        <h1>Find an Available Bed</h1>
        <p className="page-description">
          Sample facility inventory for {location?.area || "your selected area"}, {location?.city || "your city"}. Distances and coordinates are illustrative demo values.
        </p>

        {!supportedCity ? <div className="resource-demo-notice">The current sample hospital dataset covers Ludhiana only. Change your location to Ludhiana to explore these sample facilities.</div> : <>
        <MapContainer
          center={[30.90, 75.86]}
          zoom={12}
          style={{ height: 300, borderRadius: 12, margin: "16px 0" }}
        >
          <TileLayer
            url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution="&copy; OpenStreetMap contributors"
          />
          {hospitalsData
            .filter((h) => h.lat && h.lng)
            .map((h) => (
              <CircleMarker
                key={h.id}
                center={[h.lat, h.lng]}
                radius={12}
                pathOptions={{
                  color: h.status === "Available" ? "#16a34a" : "#dc2626",
                  fillOpacity: 0.6,
                }}
              >
                <Popup>
                  <strong>{h.name}</strong>
                  <br />
                  {h.generalBeds} beds · {h.status}
                </Popup>
              </CircleMarker>
            ))}
        </MapContainer>

        <div className="hospital-list">
          {hospitalsData.map((hospital) => (
            <div className="hospital-card" key={hospital.id}>
              <div>
                <h2>{hospital.name}</h2>
                <p>📍 {hospital.area} · {hospital.distance} km away</p>
              </div>

              <div className="bed-count">
                <strong>{hospital.generalBeds}</strong>
                <span>general beds · {hospital.icuBeds} ICU · {hospital.ventilators} ventilators</span>
              </div>

              <p className={`status-tag status-${hospital.status.toLowerCase()}`}>
                {hospital.status}
              </p>

              <button onClick={() => navigate(`/emergency/resource/${hospital.id}`)}>
                View Details
              </button>
            </div>
          ))}
        </div>
        </>}
      </main>
    </div>
  );
}

export default FindBed;