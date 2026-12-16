
import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import useProviderFacilities from "../../hooks/useProviderFacilities";
import "./ProviderDashboard.css";

const API_URL = "http://localhost:5000/api";

function HospitalDashboard() {
  const {
    facilities,
    selectedFacility,
    selectedProviderId,
    selectFacility,
    inventory,
    facilitiesLoading,
    inventoryLoading,
    error,
  } = useProviderFacilities("hospital");

  const [pendingRequests, setPendingRequests] = useState(null);

  useEffect(() => {
    let cancelled = false;

    async function loadPendingRequests() {
      const token = localStorage.getItem("resqnet_token");

      if (!token || !selectedProviderId) {
        setPendingRequests(null);
        return;
      }

      try {
        const response = await fetch(
          `${API_URL}/provider-responses/inbox`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        const result = await response.json();

        if (!response.ok || result.success === false) {
          throw new Error("Could not load emergency activity.");
        }

        const matched = (result.requests || []).filter(
          (request) =>
            String(request.provider_id) === String(selectedProviderId) &&
            request.provider_type === "hospital" &&
            !request.response_status
        );

        if (!cancelled) {
          setPendingRequests(matched.length);
        }
      } catch {
        if (!cancelled) {
          setPendingRequests(null);
        }
      }
    }

    loadPendingRequests();

    return () => {
      cancelled = true;
    };
  }, [selectedProviderId]);

  const getResource = (type) => {
    const records = inventory.filter(
      (item) =>
        String(item.resource_type || "").toLowerCase() === type
    );

    if (!records.length) return null;

    return records.reduce(
      (result, item) => ({
        total: result.total + (Number(item.total_quantity) || 0),
        available:
          result.available + (Number(item.available_quantity) || 0),
      }),
      { total: 0, available: 0 }
    );
  };

  const resources = [
    { label: "General Beds", type: "general_bed", icon: "🛏️" },
    { label: "ICU Beds", type: "icu_bed", icon: "🏥" },
    { label: "Ventilators", type: "ventilator", icon: "🫁" },
  ].map((resource) => ({
    ...resource,
    data: getResource(resource.type),
  }));

  const totalAvailable = inventory.reduce(
    (total, item) =>
      total + (Number(item.available_quantity) || 0),
    0
  );

  const configuredResources = resources.filter(
    (resource) => resource.data !== null
  ).length;

  if (facilitiesLoading) {
    return (
      <main className="provider-dashboard-loading">
        Loading your hospital dashboard...
      </main>
    );
  }

  if (!facilities.length) {
    return (
      <main className="provider-dashboard-empty">
        <h1>No assigned hospital found</h1>
        <p>
          Your account does not currently have an active, verified hospital
          assigned.
        </p>
      </main>
    );
  }

  return (
    <main className="provider-dashboard">
      <header className="provider-dashboard-header">
        <div>
          <p className="provider-eyebrow">RESQNET · HOSPITAL PORTAL</p>
          <h1>Hospital Overview</h1>
          <p>
            Monitor your hospital resources and manage incoming emergency
            requests.
          </p>
        </div>

        {facilities.length > 1 && (
          <label className="provider-facility-select">
            <span>Select hospital</span>
            <select
              value={selectedProviderId}
              onChange={(event) => selectFacility(event.target.value)}
            >
              {facilities.map((facility) => (
                <option
                  key={facility.provider_id}
                  value={facility.provider_id}
                >
                  {facility.provider_name}
                </option>
              ))}
            </select>
          </label>
        )}
      </header>

      {error && (
        <div className="provider-dashboard-alert">
          {error}
        </div>
      )}

      {selectedFacility && (
        <>
          <section className="provider-welcome-card">
            <div>
              <span className="provider-welcome-label">
                YOUR ASSIGNED FACILITY
              </span>
              <h2>{selectedFacility.provider_name}</h2>
              <p>
                {selectedFacility.area || selectedFacility.city || "Location unavailable"}
              </p>
            </div>

            <span className="provider-verified-badge">
              ✓ Verified facility
            </span>
          </section>

          <section className="provider-overview-stats">
            <article className="provider-overview-stat">
              <span>Available resources</span>
              <strong>
                {inventoryLoading ? "—" : totalAvailable}
              </strong>
              <small>Across configured inventory</small>
            </article>

            <article className="provider-overview-stat">
              <span>Configured resource types</span>
              <strong>
                {inventoryLoading ? "—" : `${configuredResources}/3`}
              </strong>
              <small>General beds, ICU beds and ventilators</small>
            </article>

            <article className="provider-overview-stat">
              <span>Awaiting response</span>
              <strong>{pendingRequests === null ? "—" : pendingRequests}</strong>
              <small>Matched emergency requests</small>
            </article>
          </section>

          <section className="provider-dashboard-section">
            <div className="provider-dashboard-section-heading">
              <div>
                <p className="provider-eyebrow">RESOURCE STATUS</p>
                <h2>Bed & Equipment Availability</h2>
              </div>
              <Link to="/hospital/beds">Manage inventory →</Link>
            </div>

            {inventoryLoading ? (
              <p className="provider-dashboard-muted">Loading inventory...</p>
            ) : (
              <div className="provider-resource-overview">
                {resources.map((resource) => (
                  <article
                    className="provider-resource-overview-card"
                    key={resource.type}
                  >
                    <span className="provider-resource-icon">
                      {resource.icon}
                    </span>
                    <div>
                      <h3>{resource.label}</h3>
                      {resource.data ? (
                        <>
                          <strong>
                            {resource.data.available} available
                          </strong>
                          <p>
                            Total capacity: {resource.data.total}
                          </p>
                        </>
                      ) : (
                        <>
                          <strong className="provider-not-configured">
                            Not configured
                          </strong>
                          <p>Add this resource through inventory management.</p>
                        </>
                      )}
                    </div>
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="provider-dashboard-section">
            <div className="provider-dashboard-section-heading">
              <div>
                <p className="provider-eyebrow">QUICK ACTIONS</p>
                <h2>Manage Your Hospital</h2>
              </div>
            </div>

            <div className="provider-quick-actions">
              <Link
                to="/hospital/beds"
                className="provider-quick-action"
              >
                <span>🛏️</span>
                <div>
                  <h3>Bed & Equipment Inventory</h3>
                  <p>View and manage your available resources.</p>
                </div>
                <strong>→</strong>
              </Link>

              <Link
                to="/hospital/emergency-requests"
                className="provider-quick-action"
              >
                <span>🚨</span>
                <div>
                  <h3>Emergency Requests</h3>
                  <p>
                    Review matched requests and accept or reject offers.
                  </p>
                </div>
                <strong>→</strong>
              </Link>

              <Link
                to="/hospital/requests"
                className="provider-quick-action"
              >
                <span>📋</span>
                <div>
                  <h3>Existing Requests</h3>
                  <p>Open the existing hospital requests module.</p>
                </div>
                <strong>→</strong>
              </Link>
            </div>
          </section>
        </>
      )}
    </main>
  );
}

export default HospitalDashboard;
