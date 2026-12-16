import { MapContainer, TileLayer, CircleMarker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";

const statusColor = {
  available: "#16a34a",
  low: "#f59e0b",
  critical: "#dc2626",
};

const cityStatus = [
  { city: "Chandigarh", status: "available", lat: 30.7333, lng: 76.7794 },
  { city: "Mohali", status: "low", lat: 30.7046, lng: 76.7179 },
  { city: "Panchkula", status: "critical", lat: 30.6942, lng: 76.8606 },
  { city: "Zirakpur", status: "available", lat: 30.6425, lng: 76.8173 },
];

function ResourceMap() {
  return (
    <div className="card">
      <h2>Resource Map</h2>
      <p>Overall resource status for each city.</p>

      <MapContainer
        center={[30.69, 76.79]}
        zoom={11}
        style={{ height: 400, borderRadius: 12 }}
      >
        <TileLayer
          url="https://tile.openstreetmap.org/{z}/{x}/{y}.png"
          attribution="&copy; OpenStreetMap contributors"
        />

        {cityStatus.map((entry) => (
          <CircleMarker
            key={entry.city}
            center={[entry.lat, entry.lng]}
            radius={14}
            pathOptions={{
              color: statusColor[entry.status],
              fillColor: statusColor[entry.status],
              fillOpacity: 0.6,
            }}
          >
            <Popup>
              <strong>{entry.city}</strong>
              <br />
              Status: {entry.status}
            </Popup>
          </CircleMarker>
        ))}
      </MapContainer>
    </div>
  );
}

export default ResourceMap;