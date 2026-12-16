import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import useProviderFacilities from "../../hooks/useProviderFacilities";
import { LOW_STOCK_THRESHOLD } from "../../data/bloodBanks.js";
import "./BloodBankDashboard.css";

const API_URL = "http://localhost:5000/api";

const BLOOD_GROUPS = [
  "A+", "A-", "B+", "B-",
  "O+", "O-", "AB+", "AB-",
];

function BloodBankDashboard() {
  const {
    facilities,
    selectedFacility,
    selectedProviderId,
    selectFacility,
    inventory,
    facilitiesLoading,
    inventoryLoading,
    error,
  } = useProviderFacilities("blood_bank");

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
            request.provider_type === "blood_bank" &&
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

  const bloodStock = useMemo(() => {
    return BLOOD_GROUPS.map((group) => {
      const records = inventory.filter(
        (item) =>
          item.resource_type === "blood_unit" &&
          String(item.blood_group || "").toUpperCase() === group
      );

      if (!records.length) {
        return {
          group,
          configured: false,
          available: 0,
          total: 0,
        };
      }

      return {
        group,
        configured: true,
        available: records.reduce(
          (sum, item) =>
            sum + (Number(item.available_quantity) || 0),
          0
        ),
        total: records.reduce(
          (sum, item) =>
            sum + (Number(item.total_quantity) || 0),
          0
        ),
      };
    });
  }, [inventory]);

  const totalAvailable = bloodStock.reduce(
    (sum, item) => sum + item.available,
    0
  );

  const configuredGroups = bloodStock.filter(
    (item) => item.configured
  ).length;

  const lowStockGroups = bloodStock.filter(
    (item) =>
      item.configured &&
      item.available < LOW_STOCK_THRESHOLD
  ).length;

  if (facilitiesLoading) {
    return (
      <main className="provider-dashboard-loading">
        Loading your blood bank dashboard...
      </main>
    );
  }

  if (!facilities.length) {
    return (
      <main className="provider-dashboard-empty">
        <h1>No assigned blood bank found</h1>
        <p>
          Your account does not currently have an active,
          verified blood bank assigned.
        </p>
      </main>
    );
  }

  return (
    <main className="provider-dashboard bloodbank-provider-dashboard">
      <header className="provider-dashboard-header">
        <div>
          <p className="provider-eyebrow">
            RESQNET · BLOOD BANK PORTAL
          </p>
          <h1>Blood Bank Overview</h1>
          <p>
            Monitor blood availability and respond to incoming
            emergency requirements.
          </p>
        </div>

        {facilities.length > 1 && (
          <label className="provider-facility-select">
            <span>Select blood bank</span>
            <select
              value={selectedProviderId}
              onChange={(event) =>
                selectFacility(event.target.value)
              }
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
          <section className="provider-welcome-card bloodbank-welcome-card">
            <div>
              <span className="provider-welcome-label">
                YOUR ASSIGNED FACILITY
              </span>
              <h2>{selectedFacility.provider_name}</h2>
              <p>
                {selectedFacility.area ||
                  selectedFacility.city ||
                  "Location unavailable"}
              </p>
            </div>

            <span className="provider-verified-badge">
              ✓ Verified facility
            </span>
          </section>

          <section className="provider-overview-stats">
            <article className="provider-overview-stat">
              <span>Available blood units</span>
              <strong>
                {inventoryLoading ? "—" : totalAvailable}
              </strong>
              <small>Across configured blood groups</small>
            </article>

            <article className="provider-overview-stat">
              <span>Blood groups configured</span>
              <strong>
                {inventoryLoading
                  ? "—"
                  : `${configuredGroups}/8`}
              </strong>
              <small>Groups with inventory records</small>
            </article>

            <article className="provider-overview-stat">
              <span>Awaiting response</span>
              <strong>
                {pendingRequests === null ? "—" : pendingRequests}
              </strong>
              <small>Matched emergency requests</small>
            </article>
          </section>

          <section className="provider-dashboard-section">
            <div className="provider-dashboard-section-heading">
              <div>
                <p className="provider-eyebrow">
                  BLOOD AVAILABILITY
                </p>
                <h2>Blood Group Inventory</h2>
              </div>

              <Link to="/bloodbank/inventory">
                Manage inventory →
              </Link>
            </div>

            {inventoryLoading ? (
              <p className="provider-dashboard-muted">
                Loading blood inventory...
              </p>
            ) : (
              <div className="blood-group-overview">
                {bloodStock.map((item) => (
                  <article
                    className="blood-group-card"
                    key={item.group}
                  >
                    <div className="blood-group-card-top">
                      <span className="blood-group-symbol">
                        {item.group}
                      </span>
                      <span className="blood-group-label">
                        BLOOD GROUP
                      </span>
                    </div>

                    {item.configured ? (
                      <>
                        <strong className="blood-group-quantity">
                          {item.available}
                          <span> units available</span>
                        </strong>
                        <p>
                          Total stock: {item.total} units
                        </p>
                        <span
                          className={
                            item.available < LOW_STOCK_THRESHOLD
                              ? "blood-stock-status low"
                              : "blood-stock-status available"
                          }
                        >
                          {item.available < LOW_STOCK_THRESHOLD
                            ? "Low stock"
                            : "Available"}
                        </span>
                      </>
                    ) : (
                      <>
                        <strong className="blood-group-not-configured">
                          Not configured
                        </strong>
                        <p>Add stock through inventory management.</p>
                      </>
                    )}
                  </article>
                ))}
              </div>
            )}
          </section>

          <section className="provider-dashboard-section">
            <div className="provider-dashboard-section-heading">
              <div>
                <p className="provider-eyebrow">QUICK ACTIONS</p>
                <h2>Manage Your Blood Bank</h2>
              </div>
            </div>

            <div className="provider-quick-actions">
              <Link
                to="/bloodbank/inventory"
                className="provider-quick-action"
              >
                <span>🩸</span>
                <div>
                  <h3>Blood Inventory</h3>
                  <p>
                    View and update available blood group stock.
                  </p>
                </div>
                <strong>→</strong>
              </Link>

              <Link
                to="/bloodbank/emergency-requests"
                className="provider-quick-action"
              >
                <span>🚨</span>
                <div>
                  <h3>Emergency Requests</h3>
                  <p>
                    Review matched requirements and respond to requests.
                  </p>
                </div>
                <strong>→</strong>
              </Link>

              <Link
                to="/bloodbank/donor-recall"
                className="provider-quick-action"
              >
                <span>📞</span>
                <div>
                  <h3>Donor Recall</h3>
                  <p>
                    Access the existing donor recall module.
                  </p>
                </div>
                <strong>→</strong>
              </Link>

              <Link
                to="/bloodbank/requests"
                className="provider-quick-action"
              >
                <span>📋</span>
                <div>
                  <h3>Existing Requests</h3>
                  <p>
                    Open the existing blood bank requests module.
                  </p>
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

export default BloodBankDashboard;