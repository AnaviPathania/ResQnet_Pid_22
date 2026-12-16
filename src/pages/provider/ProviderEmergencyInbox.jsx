
import { useCallback, useEffect, useMemo, useState } from "react";
import "./ProviderEmergencyInbox.css";

const API_URL = "http://localhost:5000/api";


function formatRequestLocation(request) {
  // The API's location_text already contains the formatted location.
  if (request.location_text?.trim()) {
    return request.location_text.trim();
  }

  // Fallback when location_text is unavailable.
  const parts = [request.area, request.city]
    .filter(Boolean)
    .map((part) => String(part).trim())
    .filter(Boolean);

  return [...new Map(
    parts.map((part) => [part.toLowerCase(), part])
  ).values()].join(", ") || "Not provided";
}


function ProviderEmergencyInbox({ providerType, providerId }) {
  const [requests, setRequests] = useState([]);
  const [offers, setOffers] = useState({});
  const [messages, setMessages] = useState({});
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [loading, setLoading] = useState(true);
  const [actionLoading, setActionLoading] = useState(null);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");

  const token = localStorage.getItem("resqnet_token");

  const fetchRequests = useCallback(async () => {
    if (!token) {
      setError("Please log in to view emergency requests.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const response = await fetch(
        `${API_URL}/provider-responses/inbox`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to load emergency requests.");
      }

      const matchedRequests = (result.requests || []).filter(
        (request) =>
          String(request.provider_id) === String(providerId) &&
          request.provider_type === providerType
      );

      setRequests(matchedRequests);

      setOffers((previous) => {
        const next = { ...previous };

        matchedRequests.forEach((request) => {
          const id = request.request_item_id;

          if (next[id] === undefined) {
            next[id] = Math.min(
              Number(request.remaining_demand) || 0,
              Number(request.available_quantity) || 0
            );
          }
        });

        return next;
      });
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, [token, providerId, providerType]);

  useEffect(() => {
    fetchRequests();
  }, [fetchRequests]);

  const visibleRequests = useMemo(() => {
    const query = search.trim().toLowerCase();

    return requests.filter((request) => {
      const matchesSearch =
        !query ||
        [
          request.public_request_code,
          request.emergency_type,
          request.description,
          request.location_text,
          request.area,
          request.city,
          request.resource_name,
          request.blood_group,
        ]
          .filter(Boolean)
          .some((value) => String(value).toLowerCase().includes(query));

      const responseStatus = request.response_status || "awaiting";

      const matchesStatus =
        statusFilter === "all" ||
        (statusFilter === "awaiting" && responseStatus === "awaiting") ||
        (statusFilter === "accepted" && responseStatus === "accepted") ||
        (statusFilter === "rejected" && responseStatus === "rejected");

      return matchesSearch && matchesStatus;
    });
  }, [requests, search, statusFilter]);

  const summary = useMemo(() => ({
    incoming: requests.length,
    awaiting: requests.filter((r) => !r.response_status).length,
    accepted: requests.filter((r) => r.response_status === "accepted").length,
    rejected: requests.filter((r) => r.response_status === "rejected").length,
  }), [requests]);

  const updateOffer = (id, value) => {
    setOffers((previous) => ({
      ...previous,
      [id]: value,
    }));
  };

  const submitResponse = async (request, responseStatus) => {
    const id = request.request_item_id;
    const offeredQuantity =
      responseStatus === "accepted" ? Number(offers[id]) : 0;

    if (
      responseStatus === "accepted" &&
      (!Number.isInteger(offeredQuantity) ||
        offeredQuantity <= 0 ||
        offeredQuantity > Number(request.remaining_demand) ||
        offeredQuantity > Number(request.available_quantity))
    ) {
      setError("Enter a valid quantity within the remaining demand and available stock.");
      return;
    }

    setActionLoading(id);
    setError("");
    setNotice("");

    try {
      const response = await fetch(`${API_URL}/provider-responses`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          request_item_id: Number(id),
          provider_id: Number(providerId),
          response_status: responseStatus,
          offered_quantity: offeredQuantity,
          message: messages[id] || "",
        }),
      });

      const result = await response.json();

      if (!response.ok || result.success === false) {
        throw new Error(result.message || "Unable to submit your response.");
      }

      setNotice(result.message || "Your response was submitted.");
      await fetchRequests();
    } catch (err) {
      setError(err.message || "Unable to submit your response.");
    } finally {
      setActionLoading(null);
    }
  };

  if (loading) {
    return (
      <section className="emergency-inbox">
        <p className="inbox-loading">Loading emergency requests...</p>
      </section>
    );
  }

  return (
    <section className="emergency-inbox">
      <div className="inbox-heading">
        <div>
          <p className="provider-eyebrow">EMERGENCY RESPONSE CENTRE</p>
          <h2>Incoming Emergency Requests</h2>
          <p>Review matched requests and respond based on your available resources.</p>
        </div>

        <button
          className="inbox-refresh"
          type="button"
          onClick={fetchRequests}
        >
          ↻ Refresh
        </button>
      </div>

      {error && <div className="inbox-alert inbox-alert-error">{error}</div>}
      {notice && <div className="inbox-alert inbox-alert-success">{notice}</div>}

      <div className="inbox-summary">
        <div className="inbox-stat">
          <span>Incoming</span>
          <strong>{summary.incoming}</strong>
        </div>
        <div className="inbox-stat">
          <span>Awaiting response</span>
          <strong>{summary.awaiting}</strong>
        </div>
        <div className="inbox-stat">
          <span>Accepted</span>
          <strong>{summary.accepted}</strong>
        </div>
        <div className="inbox-stat">
          <span>Unable to fulfil</span>
          <strong>{summary.rejected}</strong>
        </div>
      </div>

      <div className="inbox-toolbar">
        <input
          type="search"
          placeholder="Search requests, location or resource..."
          value={search}
          onChange={(event) => setSearch(event.target.value)}
        />

        <select
          value={statusFilter}
          onChange={(event) => setStatusFilter(event.target.value)}
        >
          <option value="all">All requests</option>
          <option value="awaiting">Awaiting response</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>

      {visibleRequests.length === 0 ? (
        <div className="inbox-empty">
          <h3>No matching emergency requests</h3>
          <p>
            {requests.length === 0
              ? "There are currently no matched emergency requests for this facility."
              : "Try changing your search or filter."}
          </p>
        </div>
      ) : (
        <div className="inbox-request-list">
          {visibleRequests.map((request) => {
            const id = request.request_item_id;
            const alreadyAccepted = request.response_status === "accepted";
            const alreadyRejected = request.response_status === "rejected";
            const canRespond = !alreadyAccepted;
            const remaining = Number(request.remaining_demand) || 0;
            const available = Number(request.available_quantity) || 0;

            return (
              <article className="inbox-request-card" key={id}>
                <div className="inbox-card-heading">
                  <div>
                    <span className="inbox-request-code">
                      {request.public_request_code || `Request #${request.request_id}`}
                    </span>
                    <h3>{request.emergency_type || "Emergency request"}</h3>
                  </div>

                  <span className={`inbox-status ${
                    alreadyAccepted
                      ? "status-accepted"
                      : alreadyRejected
                        ? "status-rejected"
                        : "status-awaiting"
                  }`}>
                    {request.response_status || "Awaiting response"}
                  </span>
                </div>

                {request.description && (
                  <p className="inbox-description">{request.description}</p>
                )}

                <div className="inbox-request-details">
                  <div>
                    <span>Resource</span>
                    <strong>
                      {request.resource_name}
                      {request.blood_group ? ` · ${request.blood_group}` : ""}
                    </strong>
                  </div>
                  <div>
                    <span>Requested</span>
                    <strong>{request.requested_quantity} {request.unit_name}</strong>
                  </div>
                  <div>
                    <span>Remaining demand</span>
                    <strong>{remaining} {request.unit_name}</strong>
                  </div>
                  <div>
                    <span>Your available stock</span>
                    <strong>{available} {request.unit_name}</strong>
                  </div>
                <div className="inbox-location">
                <span>Location</span>
                <strong>{formatRequestLocation(request)}</strong>
                </div>
                </div>

                {alreadyAccepted ? (
                  <div className="inbox-response-note">
                    <strong>Accepted and reserved</strong>
                    <span>
                      Your offer: {request.offered_quantity} {request.unit_name}.
                      Inventory has been reserved by the backend.
                    </span>
                  </div>
                ) : (
                  <div className="inbox-action-area">
                    {alreadyRejected && (
                      <p className="inbox-previous-response">
                        You previously rejected this request. You may submit a new response
                        if it is still eligible.
                      </p>
                    )}

                    <label className="inbox-field">
                      <span>Quantity you can provide</span>
                      <input
                        type="number"
                        min="1"
                        max={Math.min(remaining, available)}
                        step="1"
                        value={offers[id] ?? ""}
                        disabled={!canRespond || remaining <= 0 || available <= 0}
                        onChange={(event) => updateOffer(id, event.target.value)}
                      />
                    </label>

                    <label className="inbox-field">
                      <span>Message (optional)</span>
                      <input
                        type="text"
                        maxLength="500"
                        placeholder="Add a note for this request..."
                        value={messages[id] || ""}
                        onChange={(event) =>
                          setMessages((previous) => ({
                            ...previous,
                            [id]: event.target.value,
                          }))
                        }
                      />
                    </label>

                    <div className="inbox-actions">
                      <button
                        type="button"
                        className="inbox-accept"
                        disabled={
                          actionLoading === id ||
                          remaining <= 0 ||
                          available <= 0 ||
                          Number(offers[id]) <= 0
                        }
                        onClick={() => submitResponse(request, "accepted")}
                      >
                        {actionLoading === id ? "Submitting..." : "Accept & reserve"}
                      </button>

                      <button
                        type="button"
                        className="inbox-reject"
                        disabled={actionLoading === id}
                        onClick={() => submitResponse(request, "rejected")}
                      >
                        Unable to fulfil
                      </button>
                    </div>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export default ProviderEmergencyInbox;
