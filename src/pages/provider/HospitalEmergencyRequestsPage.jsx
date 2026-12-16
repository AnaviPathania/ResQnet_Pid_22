
import useProviderFacilities from "../../hooks/useProviderFacilities";
import ProviderEmergencyInbox from "./ProviderEmergencyInbox";

function HospitalEmergencyRequestsPage() {
  const {
    facilities,
    selectedFacility,
    selectedProviderId,
    selectFacility,
    facilitiesLoading,
    error,
  } = useProviderFacilities("hospital");

  if (facilitiesLoading) {
    return (
      <main className="provider-page-loading">
        Loading your hospital emergency requests...
      </main>
    );
  }

  if (!facilities.length) {
    return (
      <main className="provider-page-empty">
        <h2>No assigned hospital found</h2>
        <p>Your account does not currently have an active, verified hospital assigned.</p>
      </main>
    );
  }

  return (
    <main className="provider-page">
      <header className="provider-page-header">
        <div>
          <p className="provider-eyebrow">HOSPITAL PORTAL</p>
          <h1>Emergency Requests</h1>
          <p>Review incoming requests for beds and medical equipment.</p>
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

      {error && <p className="provider-error">{error}</p>}

      {selectedFacility && (
        <>
          <div className="provider-facility-heading">
            <h2>{selectedFacility.provider_name}</h2>
            <p>
              {selectedFacility.area || selectedFacility.city || "Location unavailable"}
            </p>
          </div>

          <ProviderEmergencyInbox
            providerType="hospital"
            providerId={selectedProviderId}
          />
        </>
      )}
    </main>
  );
}

export default HospitalEmergencyRequestsPage;
