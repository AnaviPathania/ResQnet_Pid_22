
import "../provider/ProviderInventory.css";

function BedInventory({ hospital }) {
  const resources = [
    {
      label: "General Beds",
      data: hospital.generalBeds,
      icon: "🛏️",
      description: "Standard patient accommodation",
      className: "general",
    },
    {
      label: "ICU Beds",
      data: hospital.icuBeds,
      icon: "🏥",
      description: "Critical care capacity",
      className: "icu",
    },
    {
      label: "Ventilators",
      data: hospital.ventilators,
      icon: "🫁",
      description: "Respiratory support equipment",
      className: "ventilator",
    },
  ];

  const configuredResources = resources.filter((item) => item.data);
  const totalCapacity = configuredResources.reduce(
    (sum, item) => sum + item.data.total,
    0
  );
  const totalAvailable = configuredResources.reduce(
    (sum, item) => sum + item.data.available,
    0
  );
  const totalUnavailable = configuredResources.reduce(
    (sum, item) => sum + item.data.unavailable,
    0
  );

  return (
    <section className="provider-inventory-section">
      <div className="inventory-section-heading">
        <div>
          <span className="inventory-eyebrow">RESOURCE MANAGEMENT</span>
          <h2>Available resources</h2>
          <p>Review total capacity and current availability at your facility.</p>
        </div>

        <div className="inventory-total">
          <span>Total recorded capacity</span>
          <strong>{totalCapacity}</strong>
        </div>
      </div>

      <div className="inventory-overview-grid">
        <div className="inventory-overview-card">
          <span>Total capacity</span>
          <strong>{totalCapacity}</strong>
        </div>
        <div className="inventory-overview-card overview-available">
          <span>Available</span>
          <strong>{totalAvailable}</strong>
        </div>
        <div className="inventory-overview-card overview-unavailable">
          <span>Unavailable</span>
          <strong>{totalUnavailable}</strong>
        </div>
      </div>

      <div className="bed-inventory-grid">
        {resources.map((resource) => {
          const configured = Boolean(resource.data);

          return (
            <article
              key={resource.label}
              className={`inventory-stat-card inventory-${resource.className}`}
            >
              <div className="inventory-card-top">
                <div className="inventory-icon">{resource.icon}</div>
                <span
                  className={`inventory-status ${
                    !configured
                      ? "status-unconfigured"
                      : resource.data.available > 0
                        ? "status-available"
                        : "status-empty"
                  }`}
                >
                  {!configured
                    ? "Not configured"
                    : resource.data.available > 0
                      ? "Available"
                      : "Unavailable"}
                </span>
              </div>

              {configured ? (
                <>
                  <div className="inventory-card-value">
                    {resource.data.available}
                  </div>
                  <h3>{resource.label}</h3>
                  <p>{resource.description}</p>

                  <div className="resource-quantity-list">
                    <div>
                      <span>Total capacity</span>
                      <strong>{resource.data.total}</strong>
                    </div>
                    <div>
                      <span>Available</span>
                      <strong>{resource.data.available}</strong>
                    </div>
                    <div>
                      <span>Unavailable</span>
                      <strong>{resource.data.unavailable}</strong>
                    </div>
                  </div>
                </>
              ) : (
                <>
                  <div className="inventory-card-value inventory-dash">—</div>
                  <h3>{resource.label}</h3>
                  <p>{resource.description}</p>
                  <div className="inventory-card-footer">
                    <span>No inventory record found</span>
                  </div>
                </>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}

export default BedInventory;
