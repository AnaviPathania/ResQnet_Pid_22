
import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getActiveEmergencyRequest } from '../../utils/emergencyFlow.js';
import './Matching.css';

function Matching() {
  const navigate = useNavigate();

  const [request, setRequest] = useState(null);
  const [matches, setMatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;

    const loadMatches = async () => {
      const activeRequest = getActiveEmergencyRequest();

      if (!activeRequest) {
        navigate('/emergency/sos', { replace: true });
        return;
      }

      setRequest(activeRequest);

      if (!activeRequest.backendRequestId) {
        setError('This request does not have a backend request ID. Please create a new SOS request.');
        setLoading(false);
        return;
      }

      try {
        const response = await fetch(
          `http://localhost:5000/api/matching/${activeRequest.backendRequestId}/matches`
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || 'Could not load provider matches.');
        }

        if (!cancelled) {
          setMatches(result.matches || []);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message || 'Unable to connect to the backend.');
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    };

    loadMatches();

    return () => {
      cancelled = true;
    };
  }, [navigate]);

  if (!request) return null;

  return (
    <div className="matching-page">
      <header className="matching-header">
        <div className="matching-logo">ResQ<span>Net</span></div>
        <span>MATCHING</span>
      </header>

      <main className="matching-content">
        <div className="matching-icon">⌕</div>

        <p className="matching-label">RESOURCE MATCHING</p>

        <h1>
          {loading
            ? 'Finding available providers...'
            : error
              ? 'Matching unavailable'
              : 'Provider matches'}
        </h1>

        <p className="matching-description">
          Request <strong>{request.publicRequestCode || request.id}</strong>
          {' · '}
          {request.emergencyType}
          {' · '}
          {request.location.area}, {request.location.city}
        </p>

        <div className="matching-card">
          {loading && (
            <p>Checking provider inventory. Please wait...</p>
          )}

          {error && (
            <p role="alert">{error}</p>
          )}

          {!loading && !error && matches.length === 0 && (
            <p>No resource items were found for this request.</p>
          )}

          {!loading && !error && matches.map((item) => (
            <div className="matching-item" key={item.request_item_id}>
              <span>🏥</span>

              <div className="matching-item-copy">
                <h3>{item.resource_name}</h3>

                <p>
                  Requested: {item.requested_quantity}
                  {' · '}
                  Fulfilled: {item.fulfilled_quantity}
                  {item.blood_group ? ` · Blood group: ${item.blood_group}` : ''}
                </p>

                <small>Item status: {item.item_status}</small>

                {item.providers?.length > 0 ? (
                  item.providers.map((provider) => (
                    <div key={provider.inventory_id}>
                      <p>
                        <strong>{provider.provider_name}</strong>
                        {' · '}
                        Available: {provider.available_quantity}
                      </p>

                      <small>
                        {provider.can_fulfill
                          ? 'Can fulfill the full requested quantity'
                          : 'Partial quantity available'}
                        {' · '}
                        Verification: {provider.verification_status}
                      </small>
                    </div>
                  ))
                ) : (
                  <p>No active provider currently has available inventory.</p>
                )}
              </div>

              <strong className="match-status">
                {item.providers?.length > 0
                  ? 'Providers found'
                  : 'Unavailable'}
              </strong>
            </div>
          ))}
        </div>

        <button
          className="matching-button"
          onClick={() => navigate('/emergency/chain')}
        >
          View Emergency Chain →
        </button>
      </main>
    </div>
  );
}

export default Matching;
