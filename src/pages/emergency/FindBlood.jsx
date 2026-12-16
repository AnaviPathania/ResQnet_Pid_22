import { useState } from "react";
import { bloodBanksData } from "../../data/bloodBanks.js";
import { useNavigate } from "react-router-dom";
import { createEmergencyRequest, getEmergencyLocation } from "../../utils/emergencyFlow.js";
import "./FindBlood.css";

function FindBlood() {
  const [bloodGroup, setBloodGroup] = useState("");
  const navigate = useNavigate();
  const location = getEmergencyLocation();
  const supportedCity = location?.city === "Ludhiana";
  const requestBlood = (group, bankId) => {
    const location = getEmergencyLocation();
    if (!location?.city || !location?.area) { navigate("/emergency/location"); return; }
    createEmergencyRequest({ emergencyType: "Blood requirement", message: "Created from Find Blood page", location, resources: { hospital: false, blood: true, ambulance: false }, bloodGroup: group, units: 1, preferredBloodBankId: bankId });
    navigate("/emergency/matching");
  };

  // Each bank stores stock as { "A+": 8, "B+": 2, ... }. Flatten that into
  // one row per (bank, group) — this is the same data the Blood Bank
  // dashboard reads and updates, so stock levels stay in sync here too.
  const bloodRows = bloodBanksData.flatMap((bank) =>
    Object.entries(bank.bloodStock).map(([group, units]) => ({
      id: `${bank.id}-${group}`,
      name: bank.name,
      area: bank.area,
      bloodGroup: group,
      units,
    }))
  );

  const filteredBanks = bloodGroup
    ? bloodRows.filter((bank) => bank.bloodGroup === bloodGroup)
    : bloodRows;

  return (
    <div className="find-blood-page">

      <header className="blood-header">
        <div className="blood-logo">
          ResQ<span>Net</span>
        </div>

        <span>EMERGENCY MODE</span>
      </header>


      <main className="find-blood-content">

        <p className="blood-label">
          BLOOD RESOURCES
        </p>

        <h1>Find Blood Nearby</h1>

        <p className="blood-description">
          Sample blood-bank stock for {location?.area || "your selected area"}, {location?.city || "your city"}. This inventory is illustrative, not live stock.
        </p>
        {!supportedCity && <div className="resource-demo-notice">The current sample blood-bank dataset covers Ludhiana only. Change your location to Ludhiana to explore these sample records.</div>}


        <div className="blood-filter">

          <label>
            Select Blood Group
          </label>

          <select
            value={bloodGroup}
            onChange={(event) => setBloodGroup(event.target.value)}
          >
            <option value="">
              All Blood Groups
            </option>

            <option value="A+">A+</option>
            <option value="A-">A-</option>
            <option value="B+">B+</option>
            <option value="B-">B-</option>
            <option value="AB+">AB+</option>
            <option value="AB-">AB-</option>
            <option value="O+">O+</option>
            <option value="O-">O-</option>
          </select>

        </div>


        <div className="blood-bank-list">

          {supportedCity && filteredBanks.length > 0 ? (

            filteredBanks.map((bank) => (

              <div
                className="blood-bank-card"
                key={bank.id}
              >

                <div className="blood-bank-info">

                  <div className="blood-icon">
                    🩸
                  </div>

                  <div>
                    <h2>{bank.name}</h2>

                    <p>📍 {bank.area}</p>
                  </div>

                </div>


                <div className="blood-group">
                  {bank.bloodGroup}
                </div>


                <div className="blood-units">

                  <strong>
                    {bank.units}
                  </strong>

                  <span>
                    units available
                  </span>

                </div>


                <button onClick={() => requestBlood(bank.bloodGroup, Number(bank.id.split("-")[0]))} disabled={bank.units < 1}>Request This Blood</button>

              </div>

            ))

          ) : supportedCity ? (
            <p className="blood-no-results">No blood banks found for this blood group.</p>
          ) : null}

        </div>

      </main>

    </div>
  );
}

export default FindBlood;