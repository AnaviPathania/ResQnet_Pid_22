import { useNavigate, useParams } from "react-router-dom";
import { hospitalsData } from "../../data/hospitals.js";
import { createEmergencyRequest, getEmergencyLocation } from "../../utils/emergencyFlow.js";
import "./ResourceDetails.css";

function ResourceDetails() {
  const navigate = useNavigate();
  const { id } = useParams();

  const hospital = hospitalsData.find((h) => h.id === Number(id));

  const handleRequest = () => {
    const location = getEmergencyLocation();
    if (!location?.city || !location?.area) { navigate("/emergency/location"); return; }
    createEmergencyRequest({
      emergencyType: "Hospital bed request",
      message: `Requested a General bed at ${hospital.name}`,
      location,
      resources: { hospital: true, blood: false, ambulance: false },
      bedType: "General",
      preferredHospitalId: hospital.id,
    });
    navigate("/emergency/matching");
  };

  if (!hospital) {
    return (
      <div className="resource-details-page">
        <main className="details-content">
          <h1>Resource not found</h1>
          <button className="request-button" onClick={() => navigate("/emergency/bed")}>
            ← Back to hospitals
          </button>
        </main>
      </div>
    );
  }

  const isFull = hospital.status === "Full";

  return (
    <div className="resource-details-page">
      <header className="details-header">
        <div className="details-logo">
          ResQ<span>Net</span>
        </div>

        <span>EMERGENCY MODE</span>
      </header>

      <main className="details-content">
        <p className="details-label">RESOURCE DETAILS</p>

        <h1>{hospital.name}</h1>

        <p className="details-location">📍 {hospital.area}</p>

        <div className="details-card">
          <div className="detail-row">
            <span>Resource Type</span>
            <strong>Hospital</strong>
          </div>

          <div className="detail-row">
            <span>Available Beds</span>
            <strong>{hospital.generalBeds}</strong>
          </div>

          <div className="detail-row">
            <span>ICU Beds</span>
            <strong>{hospital.icuBeds}</strong>
          </div>

          <div className="detail-row">
            <span>Ventilators</span>
            <strong>{hospital.ventilators}</strong>
          </div>

          <div className="detail-row">
            <span>Emergency Support</span>
            <strong>{isFull ? "Full" : "Available"}</strong>
          </div>

          <div className="detail-row">
            <span>Distance</span>
            <strong>{hospital.distance} km</strong>
          </div>
        </div>

        <div className="details-info">
          <h2>About this resource</h2>

          <p>
            {isFull
              ? "This hospital has no emergency beds available right now."
              : "This hospital currently has emergency beds available and can receive emergency patients."}
          </p>
        </div>

        <button className="request-button" onClick={handleRequest} disabled={hospital.generalBeds <= 0}>
          Request This Bed →
        </button>
      </main>
    </div>
  );
}

export default ResourceDetails;