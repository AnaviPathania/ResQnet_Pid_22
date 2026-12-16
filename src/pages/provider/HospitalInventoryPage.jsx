
import useProviderFacilities from "../../hooks/useProviderFacilities";
import BedInventory from "../hospital/BedInventory.jsx";

function HospitalInventoryPage() {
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

  const getResource = (type) => {
    const record = inventory.find(
      (item) => String(item.resource_type || "").toLowerCase() === type
    );

    if (!record) return null;

    const total = Number(record.total_quantity) || 0;
    const available = Number(record.available_quantity) || 0;

    return {
      total,
      available,
      unavailable: Math.max(0, total - available),
      configured: true,
    };
  };

  const hospital = selectedFacility
    ? {
        id: selectedFacility.provider_id,
        name: selectedFacility.provider_name,
        area: selectedFacility.area || selectedFacility.city || "Location unavailable",
        generalBeds: getResource("general_bed"),
        icuBeds: getResource("icu_bed"),
        ventilators: getResource("ventilator"),
      }
    : null;

  if (facilitiesLoading) {
    return <main className="provider-page-loading">Loading your hospitals...</main>;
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
          <h1>Bed & Equipment Inventory</h1>
          <p>View the capacity and currently available resources at your hospital.</p>
        </div>

        {facilities.length > 1 && (
          <label className="provider-facility-select">
            <span>Select hospital</span>
            <select
              value={selectedProviderId}
              onChange={(event) => selectFacility(event.target.value)}
            >
              {facilities.map((facility) => (
                <option key={facility.provider_id} value={facility.provider_id}>
                  {facility.provider_name}
                </option>
              ))}
            </select>
          </label>
        )}
      </header>

      {error && <p className="provider-error">{error}</p>}

      {inventoryLoading ? (
        <p>Loading inventory...</p>
      ) : hospital ? (
        <>
          <div className="provider-facility-heading">
            <h2>{hospital.name}</h2>
            <p>{hospital.area}</p>
          </div>
          <BedInventory hospital={hospital} />
        </>
      ) : null}
    </main>
  );
}

export default HospitalInventoryPage;
