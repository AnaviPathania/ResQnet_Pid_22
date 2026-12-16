import { IconAmbulance } from "../../components/Icons.jsx";

function Fleet({ ambulances, selectedId, onSelect }) {
  if (ambulances.length === 0) {
    return <p className="empty-text">No ambulances match your search.</p>;
  }

  return (
    <ul className="fleet-list">
      {ambulances.map((ambulance) => (
        <li
          key={ambulance.id}
          className={
            ambulance.id === selectedId ? "fleet-card fleet-card-selected" : "fleet-card"
          }
        >
          <div className="fleet-card-icon"><IconAmbulance className="card-icon-svg" /></div>
          <h2>{ambulance.vehicleNumber}</h2>
          <p>Driver: {ambulance.driver}</p>
          <p>Area: {ambulance.area}</p>
          <div className="card-footer">
            <span
              className={
                ambulance.status === "Available"
                  ? "status status-ok"
                  : ambulance.status === "On Trip"
                  ? "status status-trip"
                  : "status status-maintenance"
              }
            >
              {ambulance.status}
            </span>
            <button onClick={() => onSelect(ambulance.id)}>
              {ambulance.id === selectedId ? "Selected" : "Select"}
            </button>
          </div>
        </li>
      ))}
    </ul>
  );
}

export default Fleet;
