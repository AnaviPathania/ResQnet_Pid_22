
import useProviderFacilities from "../../hooks/useProviderFacilities";
import BloodInventory from "../bloodbank/BloodInventory.jsx";

function BloodInventoryPage() {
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

  const bloodStock = inventory
    .filter(
      (item) =>
        String(item.resource_type || "").toLowerCase() === "blood_unit" &&
        item.blood_group
    )
    .reduce(
      (stock, item) => {
        const group = item.blood_group;
        stock[group] = {
          total:
            (stock[group]?.total || 0) +
            (Number(item.total_quantity) || 0),
          available:
            (stock[group]?.available || 0) +
            (Number(item.available_quantity) || 0),
        };

        return stock;
      },
      {}
    );

  const bank = selectedFacility
    ? {
        id: selectedFacility.provider_id,
        name: selectedFacility.provider_name,
        area: selectedFacility.area || selectedFacility.city || "Location unavailable",
        bloodStock,
      }
    : null;

  if (facilitiesLoading) {
    return <main className="provider-page-loading">Loading your blood banks...</main>;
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
          <h1>Blood Inventory</h1>
          <p>View blood group capacity and currently available units.</p>
        </div>

        {facilities.length > 1 && (
          <label className="provider-facility-select">
            <span>Select blood bank</span>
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
      ) : bank ? (
        <>
          <div className="provider-facility-heading">
            <h2>{bank.name}</h2>
            <p>{bank.area}</p>
          </div>
          <BloodInventory bank={bank} />
        </>
      ) : null}
    </main>
  );
}

export default BloodInventoryPage;
