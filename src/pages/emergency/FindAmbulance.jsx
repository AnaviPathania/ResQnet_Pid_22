import { useState } from "react";
import { ambulancesData } from "../../data/ambulances.js";
import { useNavigate } from "react-router-dom";
import { createEmergencyRequest, getEmergencyLocation } from "../../utils/emergencyFlow.js";
import "./FindAmbulance.css";

function FindAmbulance() {
  const [search, setSearch] = useState("");
  const navigate = useNavigate();
  const location = getEmergencyLocation();
  const supportedCity = location?.city === "Ludhiana";
  const requestAmbulance = (ambulanceId) => {
    const location = getEmergencyLocation();
    if (!location?.city || !location?.area) { navigate("/emergency/location"); return; }
    createEmergencyRequest({ emergencyType: "Ambulance request", message: "Created from Find Ambulance page", location, resources: { hospital: false, blood: false, ambulance: true }, preferredAmbulanceId: ambulanceId });
    navigate("/emergency/matching");
  };

  const filteredAmbulances = ambulancesData.filter(
    (ambulance) =>
      ambulance.vehicleNumber.toLowerCase().includes(search.toLowerCase()) ||
      ambulance.driver.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="find-ambulance-page">

      <header className="ambulance-header">

        <div className="ambulance-logo">
          ResQ<span>Net</span>
        </div>

        <span>EMERGENCY MODE</span>

      </header>


      <main className="find-ambulance-content">

        <p className="ambulance-label">
          AMBULANCE RESOURCES
        </p>

        <h1>Find an Ambulance</h1>

        <p className="ambulance-description">
          Sample fleet for {location?.area || "your selected area"}, {location?.city || "your city"}. ETAs and availability are illustrative demo data.
        </p>
        {!supportedCity && <div className="resource-demo-notice">The current sample ambulance dataset covers Ludhiana only. Change your location to Ludhiana to explore these sample vehicles.</div>}


        <input
          type="text"
          placeholder="Search ambulance..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />


        <div className="ambulance-list">

          {supportedCity && filteredAmbulances.length > 0 ? (

            filteredAmbulances.map((ambulance) => (

              <div
                className="ambulance-card"
                key={ambulance.id}
              >

                <div className="ambulance-info">

                  <div className="ambulance-icon">
                    🚑
                  </div>

                  <div>
                    <h2>{ambulance.vehicleNumber}</h2>

                    <p>📍 {ambulance.area} · Driver: {ambulance.driver}</p>
                  </div>

                </div>


                <div className="ambulance-status">
                  <span></span>
                  {ambulance.status}
                </div>


                <button disabled={ambulance.status !== "Available"} onClick={() => requestAmbulance(ambulance.id)}>
                  {ambulance.status === "Available" ? "Request Ambulance" : "Unavailable"}
                </button>

              </div>

            ))

          ) : supportedCity ? (
            <p className="ambulance-no-results">No ambulances found.</p>
          ) : null}

        </div>

      </main>

    </div>
  );
}

export default FindAmbulance;