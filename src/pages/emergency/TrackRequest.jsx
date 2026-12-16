
import { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { getActiveEmergencyRequest } from '../../utils/emergencyFlow.js';
import './TrackRequest.css';

const API_BASE_URL = 'http://localhost:5000/api';

function TrackRequest() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const selectedRequestId = searchParams.get('requestId');

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const activeRequest = getActiveEmergencyRequest();
    const requestId = selectedRequestId || activeRequest?.backendRequestId;

    if (!requestId || !/^\d+$/.test(String(requestId))) {
      setError('No valid emergency request ID was found.');
      setLoading(false);
      return;
    }

    let cancelled = false;

    const fetchTrackingData = async () => {
      try {
        setLoading(true);
        setError('');

        const response = await fetch(
          `${API_BASE_URL}/matching/${requestId}/matches`
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Unable to load request tracking.');
        }

        if (!cancelled) {
          setData(result);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Could not connect to the backend.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    fetchTrackingData();

    return () => {
      cancelled = true;
    };
  }, [selectedRequestId]);

  if (loading) {
    return (
      <main className="track-content">
        <h1>Loading Request Tracking...</h1>
        <p>Fetching the latest request information.</p>
      </main>
    );
  }

  if (error) {
    return (
      <main className="track-content">
        <h1>Unable to load tracking</h1>
        <p>{error}</p>
        <button
          className="dashboard-button"
          onClick={() => navigate('/emergency/history')}
        >
          Back to Request History
        </button>
      </main>
    );
  }

  const request = data.request;
  const matches = data.matches || [];
  const providerResponses = data.provider_responses || [];
  const reservations = data.reservations || [];

  const totalRequested = matches.reduce(
    (total, item) => total + Number(item.requested_quantity || 0),
    0
  );

  const totalReserved = matches.reduce(
    (total, item) => total + Number(item.reserved_quantity || 0),
    0
  );

  const totalLegacyAccounted = matches.reduce(
    (total, item) => total + Number(item.legacy_accounted_quantity || 0),
    0
  );

  const totalPhysicallyRecorded = matches.reduce(
    (total, item) => total + Number(item.physically_recorded_quantity || 0),
    0
  );

  const totalRemaining = matches.reduce(
    (total, item) => total + Number(item.remaining_unreserved_quantity || 0),
    0
  );

  const matchingDone = matches.length > 0;
  const responseDone = providerResponses.length > 0;
  const reservationDone = reservations.length > 0;

  const allPhysicallyDelivered =
    matches.length > 0 &&
    matches.every(
      item =>
        Number(item.physically_recorded_quantity || 0) >=
        Number(item.requested_quantity || 0)
    );

  const steps = [
    {
      title: 'Request Created',
      description: `Request ${request.public_request_code} was successfully saved in the database.`,
      done: true
    },
    {
      title: 'Resource Matching',
      description: matchingDone
        ? `${matches.length} resource requirement(s) checked against currently available provider inventory.`
        : 'No resource matching information is available.',
      done: matchingDone
    },
    {
      title: 'Provider Response',
      description: responseDone
        ? `${providerResponses.length} provider response(s) recorded.`
        : 'Waiting for providers to accept or reject the request.',
      done: responseDone
    },
    {
      title: 'Reservation and Physical Delivery',
      description: allPhysicallyDelivered
        ? 'All requested quantities have recorded delivery entries.'
        : `${totalReserved} unit(s) reserved. ${totalPhysicallyRecorded} of ${totalRequested} unit(s) have recorded physical delivery.`,
      done: allPhysicallyDelivered
    }
  ];

  const activeStepIndex = steps.findIndex(step => !step.done);

  return (
    <div className="track-page">
      <header className="track-header">
        <div className="track-logo">
          ResQ<span>Net</span>
        </div>
        <span>REQUEST TRACKING</span>
      </header>

      <main className="track-content">
        <p className="track-label">REQUEST STATUS</p>

        <h1>Track Your Emergency Request</h1>

        <p className="track-description">
          Follow provider responses, resource reservations and
          physically recorded delivery progress.
        </p>

        <div className="request-id">
          <span>Request Code</span>
          <strong>{request.public_request_code}</strong>
        </div>

        <div className="track-meta">
          <span>{request.emergency_type}</span>
          <span>📍 {request.location_text}</span>
          <span>
            Database Status: {request.request_status.replaceAll('_', ' ')}
          </span>
        </div>

        <section className="track-accounting">
          <h2>Resource Accounting Summary</h2>

          <div className="track-accounting-grid">
            <div className="track-accounting-card">
              <span>Requested</span>
              <strong>{totalRequested}</strong>
            </div>

            <div className="track-accounting-card">
              <span>Reserved</span>
              <strong>{totalReserved}</strong>
            </div>

            <div className="track-accounting-card">
              <span>Delivery Recorded</span>
              <strong>{totalPhysicallyRecorded}</strong>
            </div>

            <div className="track-accounting-card">
              <span>Legacy Accounted</span>
              <strong>{totalLegacyAccounted}</strong>
            </div>

            <div className="track-accounting-card">
              <span>Remaining Unreserved</span>
              <strong>{totalRemaining}</strong>
            </div>
          </div>

          {totalLegacyAccounted > 0 && (
            <p className="track-legacy-warning">
              Some quantities are recorded through legacy accounting.
              They are not verified as physically delivered because no
              corresponding delivery entry exists in the current ledger.
            </p>
          )}
        </section>

        <section className="track-resource-section">
          <h2>Resource-wise Progress</h2>

          {matches.map(item => (
            <div className="track-resource-card" key={item.request_item_id}>
              <h3>
                {item.resource_name}
                {item.blood_group ? ` (${item.blood_group})` : ''}
              </h3>

              <div className="track-resource-details">
                <p>
                  Requested: <strong>{item.requested_quantity}</strong>
                </p>
                <p>
                  Reserved: <strong>{item.reserved_quantity ?? 0}</strong>
                </p>
                <p>
                  Physically delivered (recorded):{' '}
                  <strong>{item.physically_recorded_quantity ?? 0}</strong>
                </p>
                <p>
                  Legacy-accounted:{' '}
                  <strong>{item.legacy_accounted_quantity ?? 0}</strong>
                </p>
                <p>
                  Remaining unreserved:{' '}
                  <strong>{item.remaining_unreserved_quantity ?? 0}</strong>
                </p>
              </div>

              <p className="track-item-status">
                Item status: {item.item_status?.replaceAll('_', ' ')}
              </p>
            </div>
          ))}
        </section>

        <section className="timeline">
          <h2>Request Progress</h2>

          {steps.map((step, index) => (
            <div key={step.title}>
              <div
                className={`timeline-item ${
                  step.done ? 'completed' : ''
                } ${
                  index === activeStepIndex ? 'active' : ''
                }`}
              >
                <div className="timeline-circle">
                  {step.done ? '✓' : index + 1}
                </div>

                <div>
                  <h2>{step.title}</h2>
                  <p>{step.description}</p>
                </div>
              </div>

              {index !== steps.length - 1 && (
                <div className="timeline-line" />
              )}
            </div>
          ))}
        </section>

        <p className="track-disclaimer">
          Tracking reflects information recorded in the ResQNet database.
          Provider availability does not confirm acceptance. A reservation
          represents committed inventory, while physical delivery is counted
          only when a fulfilment record is entered.
        </p>

        <button
          className="dashboard-button"
          onClick={() => navigate('/emergency/dashboard')}
        >
          Back to Emergency Dashboard
        </button>

        <button
          className="track-new-button"
          onClick={() => navigate('/emergency/history')}
        >
          View All Requests
        </button>
      </main>
    </div>
  );
}

export default TrackRequest;
