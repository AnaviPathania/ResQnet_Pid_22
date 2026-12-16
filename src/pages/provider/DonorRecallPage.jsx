
import useProviderFacilities from "../../hooks/useProviderFacilities";
import DonorRecall from "../bloodbank/DonorRecall.jsx";

function DonorRecallPage() {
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

  const bloodStock = inventory.reduce((stock, item) => {
    if (
      String(item.resource_type || "").toLowerCase() !== "blood_unit" ||
      !item.blood_group
    ) {
      return stock;
    }

    stock[item.blood_group] =
      (stock[item.blood_group] || 0) +
      Number(item.available_quantity ?? item.availableQuantity ?? 0);

    return stock;
  }, {});

  const bank = selectedFacility
    ? {
        id: selectedFacility.provider_id,
        name: selectedFacility.provider_name,
        bloodStock,
      }
    : null;

  if (facilitiesLoading) {
    return <main className="provider-page-loading">Loading donor recall...</main>;
  }

  if (!facilities.length) {
    return (
      <main className="provider-page-empty">
        <h2>No assigned blood bank found</h2>
        <p>An active, verified blood bank assignment is required.</p>
      </main>
    );
  }

  return (
    <main className="provider-page">
      <header className="provider-page-header">
        <div>
          <p className="provider-eyebrow">BLOOD BANK PORTAL</p>
          <h1>Donor Recall</h1>
          <p>Review the existing donor recall demonstration for this facility.</p>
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

      {inventoryLoading ? (
        <p>Loading blood stock...</p>
      ) : bank ? (
        <DonorRecall bank={bank} />
      ) : null}
    </main>
  );
}

export default DonorRecallPage;
