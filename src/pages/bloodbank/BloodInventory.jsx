
import { LOW_STOCK_THRESHOLD } from "../../data/bloodBanks.js";
import "../provider/ProviderInventory.css";

function BloodInventory({ bank }) {
  const { name, bloodStock = {} } = bank;
  const stockList = Object.entries(bloodStock).sort(([a], [b]) =>
    a.localeCompare(b)
  );

  const totalUnits = stockList.reduce(
    (sum, [, stock]) => sum + stock.total,
    0
  );

  const availableUnits = stockList.reduce(
    (sum, [, stock]) => sum + stock.available,
    0
  );

  const unavailableUnits = totalUnits - availableUnits;

  const lowStockCount = stockList.filter(
    ([, stock]) => stock.available < LOW_STOCK_THRESHOLD
  ).length;

  return (
    <section className="provider-inventory-section">
      <div className="inventory-section-heading">
        <div>
          <span className="inventory-eyebrow">BLOOD STOCK MANAGEMENT</span>
          <h2>Available blood groups</h2>
          <p>Review total blood stock and currently available units.</p>
        </div>

        <div className="inventory-total blood-total">
          <span>Total recorded units</span>
          <strong>{totalUnits}</strong>
        </div>
      </div>

      <div className="inventory-overview-grid">
        <div className="inventory-overview-card">
          <span>Total units</span>
          <strong>{totalUnits}</strong>
        </div>
        <div className="inventory-overview-card overview-available">
          <span>Available</span>
          <strong>{availableUnits}</strong>
        </div>
        <div className="inventory-overview-card overview-unavailable">
          <span>Unavailable</span>
          <strong>{unavailableUnits}</strong>
        </div>
      </div>

      <div className="blood-inventory-summary">
        <div className="blood-summary-item">
          <span className="blood-summary-icon">🩸</span>
          <div>
            <strong>{stockList.length}</strong>
            <span>Tracked blood groups</span>
          </div>
        </div>

        <div className="blood-summary-item">
          <span className="blood-summary-icon">⚠️</span>
          <div>
            <strong>{lowStockCount}</strong>
            <span>Low-stock groups</span>
          </div>
        </div>

        <div className="blood-summary-item">
          <span className="blood-summary-icon">✓</span>
          <div>
            <strong>{availableUnits}</strong>
            <span>Available units</span>
          </div>
        </div>
      </div>

      {stockList.length > 0 ? (
        <div className="blood-inventory-grid">
          {stockList.map(([group, stock]) => {
            const isLow = stock.available < LOW_STOCK_THRESHOLD;

            return (
              <article
                key={group}
                className={`inventory-stat-card blood-stat-card ${
                  isLow ? "blood-stat-low" : "blood-stat-available"
                }`}
              >
                <div className="inventory-card-top">
                  <div className="blood-group-icon">🩸</div>
                  <span
                    className={`inventory-status ${
                      isLow ? "status-low" : "status-available"
                    }`}
                  >
                    {stock.available === 0
                      ? "Out of stock"
                      : isLow
                        ? "Low stock"
                        : "Available"}
                  </span>
                </div>

                <div className="blood-group-name">{group}</div>
                <div className="inventory-card-value">{stock.available}</div>

                <h3>Available units</h3>
                <p>{stock.total} total units recorded</p>

                <div className="resource-quantity-list">
                  <div>
                    <span>Total</span>
                    <strong>{stock.total}</strong>
                  </div>
                  <div>
                    <span>Available</span>
                    <strong>{stock.available}</strong>
                  </div>
                  <div>
                    <span>Unavailable</span>
                    <strong>{stock.total - stock.available}</strong>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <div className="inventory-empty-state">
          <span>🩸</span>
          <h3>No blood stock recorded</h3>
          <p>No blood group inventory records were returned for this facility.</p>
        </div>
      )}
    </section>
  );
}

export default BloodInventory;
