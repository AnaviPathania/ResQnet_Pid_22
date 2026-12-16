
import { useCallback, useEffect, useState } from "react";
import "./ProviderEmergencyInbox.css";
const API_URL = "http://localhost:5000/api";

function ProviderEmergencyInbox({ providerType }) {
    const [requests, setRequests] = useState([]);
    const [quantities, setQuantities] = useState({});
    const [loading, setLoading] = useState(true);
    const [busyItem, setBusyItem] = useState(null);
    const [error, setError] = useState("");
    const [notice, setNotice] = useState("");

    const fetchInbox = useCallback(async () => {
        setLoading(true);
        setError("");

        try {
            const token = localStorage.getItem("resqnet_token");

            if (!token) {
                throw new Error("Please log in as a provider.");
            }

            const response = await fetch(
                `${API_URL}/provider-responses/inbox`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`
                    }
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Could not load requests.");
            }

            setRequests(
                (data.requests || []).filter(
                    item => item.provider_type === providerType
                )
            );
        } catch (err) {
            setError(err.message || "Could not connect to the server.");
        } finally {
            setLoading(false);
        }
    }, [providerType]);

    useEffect(() => {
        fetchInbox();
    }, [fetchInbox]);

    async function respond(item, responseStatus) {
        const remaining = Number(item.remaining_demand);
        const available = Number(item.available_quantity);

        const offeredQuantity = responseStatus === "accepted"
            ? Number(
                quantities[item.request_item_id] ??
                Math.min(remaining, available)
            )
            : 0;

        if (responseStatus === "accepted") {
            if (
                !Number.isInteger(offeredQuantity) ||
                offeredQuantity <= 0 ||
                offeredQuantity > remaining ||
                offeredQuantity > available
            ) {
                setError("Enter a valid quantity within remaining demand and available stock.");
                return;
            }
        }

        setBusyItem(item.request_item_id);
        setError("");
        setNotice("");

        try {
            const token = localStorage.getItem("resqnet_token");

            const response = await fetch(
                `${API_URL}/provider-responses`,
                {
                    method: "POST",
                    headers: {
                        "Content-Type": "application/json",
                        Authorization: `Bearer ${token}`
                    },
                    body: JSON.stringify({
                        request_item_id: item.request_item_id,
                        provider_id: item.provider_id,
                        response_status: responseStatus,
                        offered_quantity: offeredQuantity
                    })
                }
            );

            const data = await response.json();

            if (!response.ok || !data.success) {
                throw new Error(data.message || "Could not submit response.");
            }

            setNotice(
                responseStatus === "accepted"
                    ? "Request accepted and reservation processed."
                    : "Request rejected successfully."
            );

            await fetchInbox();
        } catch (err) {
            setError(err.message || "Could not submit your response.");
        } finally {
            setBusyItem(null);
        }
    }

    return (
        <section className="provider-emergency-inbox">
            <div className="provider-inbox-header">
                <div>
                    <h2>Emergency Request Inbox</h2>
                    <p>Live requests matched to your facility.</p>
                </div>

                <button
                    type="button"
                    onClick={fetchInbox}
                    disabled={loading || busyItem !== null}
                >
                    Refresh
                </button>
            </div>

            {error && (
                <p role="alert" className="provider-inbox-error">
                    {error}
                </p>
            )}

            {notice && (
                <p role="status" className="provider-inbox-success">
                    {notice}
                </p>
            )}

            {loading ? (
                <p>Loading emergency requests...</p>
            ) : requests.length === 0 ? (
                <p>No matching active emergency requests right now.</p>
            ) : (
                <div className="provider-inbox-list">
                    {requests.map(item => {
                        const remaining = Number(item.remaining_demand);
                        const available = Number(item.available_quantity);
                        const accepted = item.response_status === "accepted";
                        const rejected = item.response_status === "rejected";
                        const busy = busyItem === item.request_item_id;

                        const defaultOffer = Math.min(
                            remaining,
                            available
                        );

                        return (
                            <article
                                className="provider-inbox-card"
                                key={`${item.request_item_id}-${item.provider_id}`}
                            >
                                <div className="provider-inbox-card-header">
                                    <div>
                                        <h3>{item.emergency_type}</h3>
                                        <span>{item.public_request_code}</span>
                                    </div>

                                    <span className={`provider-response-status ${item.response_status || "pending"}`}>
                                        {item.response_status || "Pending"}
                                    </span>
                                </div>

                                <p>
                                    <strong>Location:</strong>{" "}
                                    {item.location_text || "Not provided"}
                                </p>

                                <p>
                                    <strong>Resource:</strong>{" "}
                                    {item.resource_name}
                                    {item.blood_group
                                        ? ` (${item.blood_group})`
                                        : ""}
                                </p>

                                <div className="provider-inbox-quantities">
                                    <span>Requested: {item.requested_quantity}</span>
                                    <span>Fulfilled: {item.fulfilled_quantity}</span>
                                    <span>Reserved: {item.outstanding_reserved_quantity}</span>
                                    <span>Remaining: {remaining}</span>
                                    <span>Available: {available}</span>
                                </div>

                                {accepted ? (
                                    <p>
                                        Your facility has accepted this request.
                                        Offered quantity: {item.offered_quantity}
                                    </p>
                                ) : (
                                    <>
                                        {rejected && (
                                            <p>Your previous response was rejected.</p>
                                        )}

                                        <label>
                                            Quantity to offer
                                            <input
                                                type="number"
                                                min="1"
                                                max={Math.min(remaining, available)}
                                                value={
                                                    quantities[item.request_item_id] ??
                                                    (defaultOffer > 0 ? defaultOffer : "")
                                                }
                                                disabled={
                                                    available <= 0 ||
                                                    remaining <= 0 ||
                                                    busy
                                                }
                                                onChange={e =>
                                                    setQuantities(previous => ({
                                                        ...previous,
                                                        [item.request_item_id]: e.target.value
                                                    }))
                                                }
                                            />
                                        </label>

                                        <div className="provider-inbox-actions">
                                            <button
                                                type="button"
                                                disabled={
                                                    busy ||
                                                    available <= 0 ||
                                                    remaining <= 0
                                                }
                                                onClick={() => respond(item, "accepted")}
                                            >
                                                {busy ? "Processing..." : "Accept"}
                                            </button>

                                            <button
                                                type="button"
                                                disabled={busy}
                                                onClick={() => respond(item, "rejected")}
                                            >
                                                Reject
                                            </button>
                                        </div>

                                        {available <= 0 && (
                                            <small>Cannot accept: no available stock.</small>
                                        )}
                                    </>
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
