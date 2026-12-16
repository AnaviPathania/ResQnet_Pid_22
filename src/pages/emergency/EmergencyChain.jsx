
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getActiveEmergencyRequest } from '../../utils/emergencyFlow.js';
import './EmergencyChain.css';

const API_BASE_URL = 'http://localhost:5000/api';

const number = (value) => Number(value || 0);

const getResourceIcon = (name = '') => {
  const value = name.toLowerCase();
  if (value.includes('ambulance')) return '🚑';
  if (value.includes('blood')) return '🩸';
  if (value.includes('ventilator')) return '🫁';
  if (value.includes('icu') || value.includes('bed')) return '🏥';
  return '📦';
};

function EmergencyChain() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const selectedRequestId = searchParams.get('requestId');

  const [request] = useState(() => getActiveEmergencyRequest());
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const requestId = selectedRequestId || request?.backendRequestId;

  useEffect(() => {
    if (!requestId) {
      if (!selectedRequestId) navigate('/emergency/sos', { replace: true });
      else {
        setError('Invalid request ID.');
        setLoading(false);
      }
      return;
    }

    if (!/^\d+$/.test(String(requestId))) {
      setError('Invalid request ID.');
      setLoading(false);
      return;
    }

    let cancelled = false;

    const loadData = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          `${API_BASE_URL}/matching/${requestId}/matches`
        );
        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Unable to load emergency chain.');
        }

        if (!cancelled) setData(result);
      } catch (err) {
        if (!cancelled) setError(err.message || 'Backend connection failed.');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    loadData();

    return () => {
      cancelled = true;
    };
  }, [navigate, requestId, selectedRequestId]);

  if (loading) {
    return (
      <main className="chain-state">
        <div className="chain-loader" />
        <h2>Loading your emergency request</h2>
        <p>Please wait while we retrieve the latest records.</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="chain-state">
        <h2>Unable to load Emergency Chain</h2>
        <p>{error}</p>
        <button onClick={() => navigate('/emergency/matching')}>
          Back to Matching
        </button>
      </main>
    );
  }

  const emergency = data.request;
  const matches = data.matches || [];
  const responses = data.provider_responses || [];
  const reservations = data.reservations || [];
  const history = data.history || [];

  const totals = matches.reduce(
    (result, item) => ({
      requested: result.requested + number(item.requested_quantity),
      reserved: result.reserved + number(item.reserved_quantity),
      delivered: result.delivered + number(item.physically_recorded_quantity),
      legacy: result.legacy + number(item.legacy_accounted_quantity),
      remaining: result.remaining + number(item.remaining_unreserved_quantity)
    }),
    { requested: 0, reserved: 0, delivered: 0, legacy: 0, remaining: 0 }
  );

  const getItemResponses = (item) =>
    responses.filter(
      (response) =>
        Number(response.request_item_id) === Number(item.request_item_id)
    );

  const getItemReservations = (item) =>
    reservations.filter(
      (reservation) =>
        Number(reservation.request_item_id) === Number(item.request_item_id)
    );

  const getItemStatus = (item) => {
    const requested = number(item.requested_quantity);
    const delivered = number(item.physically_recorded_quantity);
    const reserved = number(item.reserved_quantity);
    const itemResponses = getItemResponses(item);

    if (requested > 0 && delivered >= requested) return 'Delivery completed';
    if (delivered > 0) return 'Partially delivered';
    if (reserved > 0) return 'Reserved';
    if (itemResponses.some((r) => r.response_status === 'accepted')) {
      return 'Provider accepted';
    }
    if (itemResponses.some((r) => r.response_status === 'rejected')) {
      return 'Provider rejected';
    }
    if (item.providers?.length) return 'Matching providers found';
    return 'Awaiting provider';
  };

  const getStatusClass = (status) => {
    if (status === 'Delivery completed') return 'complete';
    if (status === 'Partially delivered') return 'partial';
    if (status === 'Reserved') return 'reserved';
    if (status === 'Provider rejected' || status === 'Awaiting provider') {
      return 'pending';
    }
    return 'active';
  };

  return (
    <div className="chain-page">
      <header className="chain-header">
        <div className="chain-brand">
          ResQ<span>Net</span>
          <small>EMERGENCY RESPONSE NETWORK</small>
        </div>
        <button
          className="chain-header-button"
          onClick={() => navigate('/emergency/dashboard')}
        >
          Dashboard <span>↗</span>
        </button>
      </header>

      <main className="chain-content">
        <section className="chain-hero">
          <div className="chain-hero-copy">
            <span className="chain-overline">YOUR EMERGENCY OVERVIEW</span>
            <h1>Every resource.<br />One connected response.</h1>
            <p>
              Follow the coordination of your emergency request
              and see what has been reserved and delivered.
            </p>

            <div className="chain-hero-meta">
              <span>📍 {emergency.location_text}</span>
              <span>{emergency.emergency_type}</span>
            </div>
          </div>

          <div className="chain-request-card">
            <span>YOUR REQUEST ID</span>
            <strong>{emergency.public_request_code}</strong>
            <div className="chain-request-divider" />
            <span>DATABASE STATUS</span>
            <b className="chain-request-status">
              {emergency.request_status?.replaceAll('_', ' ')}
            </b>
          </div>
        </section>

        <section className="chain-overview">
          <div className="chain-section-intro">
            <span className="chain-kicker">AT A GLANCE</span>
            <h2>Request overview</h2>
            <p>A quick look at your requested resources.</p>
          </div>

          <div className="chain-stats">
            <div className="chain-stat">
              <span>Requested</span>
              <strong>{totals.requested}</strong>
              <small>Total units</small>
            </div>
            <div className="chain-stat">
              <span>Reserved</span>
              <strong>{totals.reserved}</strong>
              <small>Provider commitments</small>
            </div>
            <div className="chain-stat chain-stat-delivered">
              <span>Delivered</span>
              <strong>{totals.delivered}</strong>
              <small>Physically recorded</small>
            </div>
            <div className="chain-stat">
              <span>Still needed</span>
              <strong>{totals.remaining}</strong>
              <small>Not yet reserved</small>
            </div>
          </div>

          {totals.legacy > 0 && (
            <div className="chain-legacy-note">
              <span>!</span>
              <p>
                <strong>Historical accounting: {totals.legacy} units.</strong>
                These quantities are present in older database records.
                They are not counted as physically delivered.
              </p>
            </div>
          )}
        </section>

        <section className="chain-resources-section">
          <div className="chain-section-intro">
            <span className="chain-kicker">YOUR EMERGENCY NEEDS</span>
            <h2>Resource progress</h2>
            <p>See the current status of each requested resource.</p>
          </div>

          {matches.length > 0 ? (
            <div className="chain-resource-list">
              {matches.map((item) => {
                const itemResponses = getItemResponses(item);
                const itemReservations = getItemReservations(item);
                const status = getItemStatus(item);
                const requested = number(item.requested_quantity);
                const delivered = number(item.physically_recorded_quantity);
                const progress = requested > 0
                  ? Math.min(100, Math.round((delivered / requested) * 100))
                  : 0;

                return (
                  <article className="chain-resource-card" key={item.request_item_id}>
                    <div className="chain-resource-top">
                      <div className="chain-resource-identity">
                        <div className="chain-resource-icon">
                          {getResourceIcon(item.resource_name)}
                        </div>
                        <div>
                          <span className="chain-resource-label">REQUESTED RESOURCE</span>
                          <h3>
                            {item.resource_name}
                            {item.blood_group ? ` · ${item.blood_group}` : ''}
                          </h3>
                        </div>
                      </div>

                      <span className={`chain-status ${getStatusClass(status)}`}>
                        {status}
                      </span>
                    </div>

                    <div className="chain-progress-area">
                      <div className="chain-progress-heading">
                        <strong>Physical delivery progress</strong>
                        <span>{progress}%</span>
                      </div>
                      <div className="chain-progress-track">
                        <div
                          className="chain-progress-fill"
                          style={{ width: `${progress}%` }}
                        />
                      </div>
                      <p>
                        {delivered} of {requested} units physically recorded as delivered
                      </p>
                    </div>

                    <div className="chain-resource-stats">
                      <div>
                        <span>Requested</span>
                        <strong>{requested}</strong>
                      </div>
                      <div>
                        <span>Reserved</span>
                        <strong>{number(item.reserved_quantity)}</strong>
                      </div>
                      <div>
                        <span>Delivered</span>
                        <strong>{delivered}</strong>
                      </div>
                      <div>
                        <span>Still unreserved</span>
                        <strong>{number(item.remaining_unreserved_quantity)}</strong>
                      </div>
                    </div>

                    {number(item.legacy_accounted_quantity) > 0 && (
                      <div className="chain-resource-legacy">
                        {number(item.legacy_accounted_quantity)} legacy-accounted
                        unit(s) — not verified as physical delivery.
                      </div>
                    )}

                    <details className="chain-more-details">
                      <summary>View provider and reservation details</summary>

                      <div className="chain-detail-content">
                        <h4>Matching providers</h4>

                        {item.providers?.length > 0 ? (
                          item.providers.map((provider) => {
                            const response = itemResponses.find(
                              (entry) =>
                                Number(entry.provider_id) === Number(provider.provider_id)
                            );

                            return (
                              <div className="chain-provider-row" key={provider.provider_id}>
                                <div>
                                  <strong>{provider.provider_name}</strong>
                                  <span>
                                    {provider.verification_status ||
                                      'Verification unavailable'}
                                  </span>
                                </div>
                                <div className="chain-provider-availability">
                                  <strong>{number(provider.available_quantity)}</strong>
                                  <span>Available</span>
                                </div>
                                <span className="chain-provider-response">
                                  {response
                                    ? response.response_status
                                    : 'Awaiting response'}
                                </span>
                              </div>
                            );
                          })
                        ) : (
                          <p className="chain-detail-empty">
                            No matching provider currently has available inventory.
                          </p>
                        )}

                        {itemResponses.length > 0 && (
                          <>
                            <h4>Recorded responses</h4>
                            {itemResponses.map((response) => (
                              <p className="chain-detail-line" key={response.response_id}>
                                Provider #{response.provider_id} · {response.response_status}
                                {response.offered_quantity != null
                                  ? ` · Offered: ${response.offered_quantity}`
                                  : ''}
                                {(response.response_message || response.message)
                                  ? ` · ${response.response_message || response.message}`
                                  : ''}
                              </p>
                            ))}
                          </>
                        )}

                        <h4>Reservations</h4>
                        <p className="chain-detail-empty">
                          {itemReservations.length} reservation record(s).
                          A reservation is not proof of physical delivery.
                        </p>
                      </div>
                    </details>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="chain-empty">
              No resource details are available for this request.
            </div>
          )}
        </section>

        <details className="chain-history">
          <summary>
            <span>
              <strong>Activity history</strong>
              <small>{history.length} recorded event(s)</small>
            </span>
            <span className="chain-history-toggle">+</span>
          </summary>

          {history.length > 0 ? (
            <div className="chain-history-list">
              {history.map((entry) => (
                <div className="chain-history-item" key={entry.history_id}>
                  <span className="chain-history-dot" />
                  <div>
                    <strong>{entry.action_type.replaceAll('_', ' ')}</strong>
                    {entry.notes && <p>{entry.notes}</p>}
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="chain-detail-empty">No activity history recorded yet.</p>
          )}
        </details>

        <div className="chain-bottom-note">
          <span>ⓘ</span>
          Provider availability, acceptance, reservation and physical delivery
          are separate stages. Only a recorded fulfilment entry counts as delivery.
        </div>

        <div className="chain-actions">
          <button
            className="chain-primary"
            onClick={() =>
              navigate(`/emergency/track?requestId=${emergency.request_id}`)
            }
          >
            Track this request <span>→</span>
          </button>
          <button
            className="chain-secondary"
            onClick={() => navigate('/emergency/dashboard')}
          >
            Back to dashboard
          </button>
        </div>
      </main>
    </div>
  );
}

export default EmergencyChain;
