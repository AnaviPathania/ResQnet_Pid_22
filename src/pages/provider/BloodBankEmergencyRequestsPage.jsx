
import useProviderFacilities from "../../hooks/useProviderFacilities";
import ProviderEmergencyInbox from "./ProviderEmergencyInbox";

function BloodBankEmergencyRequestsPage() {
  const {
    facilities,
    selectedFacility,
    selectedProviderId,
    selectFacility,
    facilitiesLoading,
    error,
  } = useProviderFacilities("blood_bank");

  if (facilitiesLoading) {
    return (
      <main className="provider-page-loading">
        Loading your blood bank emergency requests...
      </main>
    );
  }

  if (!facilities.length) {
    return (
      <main className="provider-page-empty">
        <h2>No assigned blood bank found</h2>
        <p>Your account does not currently have an active, verified blood bank assigned.</p>
      </main>
    );
  }

  return (
    <main className="provider-page">
      <header className="provider-page-header">
        <div>
          <p className="provider-eyebrow">BLOOD BANK PORTAL</p>
          <h1>Emergency Blood Requests</h1>
          <p>Review matched blood requests and respond according to available stock.</p>
        </div>

        {facilities.length > 1 && (
          <label className="provider-facility-select">
            <span>Select blood bank</span>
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
            providerType="blood_bank"
            providerId={selectedProviderId}
          />
        </>
      )}
    </main>
  );
}

export default BloodBankEmergencyRequestsPage;
