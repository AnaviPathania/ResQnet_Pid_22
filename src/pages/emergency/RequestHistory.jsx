
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./RequestHistory.css";

function RequestHistory() {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    const navigate = useNavigate();

    const fetchRequests = async () => {
        try {
            setLoading(true);
            setError("");

            const response = await fetch("http://localhost:5000/api/emergency");
            const result = await response.json();

            if (!response.ok || !result.success) {
                throw new Error(result.message || "Unable to load requests");
            }

            setRequests(result.requests || []);
        } catch (err) {
            setError(err.message || "Unable to connect to the server");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchRequests();
    }, []);

    const formatStatus = (status) => {
        return (status || "unknown")
            .replaceAll("_", " ")
            .replace(/\b\w/g, (letter) => letter.toUpperCase());
    };

    const formatDate = (date) => {
        if (!date) return "Date unavailable";

        return new Date(date).toLocaleString("en-IN", {
            dateStyle: "medium",
            timeStyle: "short"
        });
    };

    return (
        <div className="request-history-page">
            <header className="request-history-header">
                <div className="request-history-logo">
                    ResQ<span>Net</span>
                </div>

                <button
                    className="history-back-button"
                    onClick={() => navigate("/emergency/dashboard")}
                >
                    ← Emergency Dashboard
                </button>
            </header>

            <main className="request-history-content">
                <section className="request-history-heading">
                    <p className="history-eyebrow">EMERGENCY MANAGEMENT</p>
                    <h1>My Request History</h1>
                    <p>
                        Review emergency requests and their resource
                        fulfilment progress.
                    </p>
                </section>

                {loading && (
                    <div className="history-message">
                        Loading emergency requests...
                    </div>
                )}

                {!loading && error && (
                    <div className="history-error">
                        <p>{error}</p>
                        <button onClick={fetchRequests}>
                            Try Again
                        </button>
                    </div>
                )}

                {!loading && !error && requests.length === 0 && (
                    <div className="history-empty">
                        <h2>No requests found</h2>
                        <p>
                            Emergency requests will appear here after they
                            are submitted.
                        </p>
                        <button
                            onClick={() => navigate("/emergency/sos")}
                        >
                            Create Emergency SOS
                        </button>
                    </div>
                )}

                {!loading && !error && requests.length > 0 && (
                    <>
                        <div className="history-summary">
                            <strong>{requests.length}</strong>
                            <span>Emergency requests recorded</span>
                        </div>

                        <div className="history-request-list">
                            {requests.map((request) => (
                                <article
                                    className="history-request-card"
                                    key={request.request_id}
                                >
                                    <div className="history-card-top">
                                        <div>
                                            <span className="history-request-code">
                                                {request.public_request_code}
                                            </span>
                                            <h2>{request.emergency_type}</h2>
                                        </div>

                                        <span
                                            className={`history-status status-${request.request_status}`}
                                        >
                                            {formatStatus(request.request_status)}
                                        </span>
                                    </div>

                                    <div className="history-request-meta">
                                        <span>
                                            📍 {request.location_text}
                                        </span>
                                        <span>
                                            {formatDate(request.created_at)}
                                        </span>
                                    </div>

                                    <div className="history-items">
                                        <h3>Requested Resources</h3>

                                        {request.items.map((item) => (
                                            <div
                                                className="history-resource-row"
                                                key={item.request_item_id}
                                            >
                                                <div>
                                                    <strong>
                                                        {item.resource_name}
                                                        {item.blood_group
                                                            ? ` (${item.blood_group})`
                                                            : ""}
                                                    </strong>
                                                    <small>
                                                        {formatStatus(item.item_status)}
                                                    </small>
                                                </div>

                                                <span>
                                                    {item.fulfilled_quantity} /{" "}
                                                    {item.requested_quantity} fulfilled
                                                </span>
                                            </div>
                                        ))}
                                    </div>

                                    <div className="history-card-bottom">
                                        <span>
                                            Request ID: {request.request_id}
                                        </span>

                                        <button
                                            onClick={() =>
                                                navigate(
                                                    `/emergency/chain?requestId=${request.request_id}`
                                                )
                                            }
                                        >
                                            View Details →
                                        </button>
                                    </div>
                                </article>
                            ))}
                        </div>
                    </>
                )}
            </main>
        </div>
    );
}

export default RequestHistory;
