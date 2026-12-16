import { useState } from "react";

function History({ ambulance }) {
  const [history] = useState(() => {
    try { return JSON.parse(localStorage.getItem(`tripHistory-${ambulance.id}`) || "[]"); }
    catch { return []; }
  });

  return (
    <section className="history">
      <h3>Trip History — {ambulance.vehicleNumber}</h3>

      {history.length === 0 ? (
        <p>No completed trips yet.</p>
      ) : (
        <ul>
          {history.map((trip) => (
            <li key={trip.id}>
              {trip.patientName}: {trip.pickup} → {trip.destination}{" "}
              (completed {trip.completedAt})
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}

export default History;
