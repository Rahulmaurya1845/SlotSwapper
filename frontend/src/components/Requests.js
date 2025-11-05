import React, { useEffect, useState } from "react";
import { getMyRequests, respondSwap } from "../api";
import "../styles/Requests.css";

export default function Requests({ token }) {
  const [incoming, setIncoming] = useState([]);
  const [outgoing, setOutgoing] = useState([]);
  const [message, setMessage] = useState("");
  const [userId, setUserId] = useState(null);

  // Get user info from localStorage
  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user"));
    if (user?._id) setUserId(user._id);
  }, []);

  async function loadRequests() {
    try {
      const data = await getMyRequests(token);
      const requests = Array.isArray(data.requests) ? data.requests : data; // flexible handling
      if (!Array.isArray(requests)) {
        setMessage("Unexpected data format from API");
        return;
      }

      // Separate into incoming/outgoing
      const incomingReqs = requests.filter((r) => r.receiver?._id === userId);
      const outgoingReqs = requests.filter((r) => r.sender?._id === userId);

      setIncoming(incomingReqs);
      setOutgoing(outgoingReqs);
    } catch (err) {
      console.error("Error fetching requests:", err);
      setMessage("Failed to load swap requests.");
    }
  }

  useEffect(() => {
    if (userId) loadRequests();
  }, [userId]);

  async function handleResponse(id, accepted) {
    try {
      await respondSwap(token, id, accepted);
      setMessage(accepted ? "Swap accepted!" : "Swap rejected!");
      loadRequests();
    } catch (err) {
      console.error(err);
      setMessage("Failed to respond to swap.");
    }
  }

  return (
    <div className="requests-container">
      <h2 className="requests-title">Swap Requests</h2>

      {message && <p className="requests-message">{message}</p>}

      <div className="requests-section">
        <h3>Incoming Requests</h3>
        {incoming.length === 0 ? (
          <p>No incoming requests.</p>
        ) : (
          <ul className="requests-list">
            {incoming.map((req) => (
              <li key={req._id} className="request-card">
                <p>
                  <strong>{req.sender?.name || "Unknown"}</strong> wants to swap{" "}
                  <em>{req.theirSlot?.title || "their slot"}</em> with your{" "}
                  <em>{req.mySlot?.title || "slot"}</em>
                </p>
                <div className="request-buttons">
                  <button
                    className="accept-btn"
                    onClick={() => handleResponse(req._id, true)}
                  >
                    Accept
                  </button>
                  <button
                    className="reject-btn"
                    onClick={() => handleResponse(req._id, false)}
                  >
                    Reject
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>

      <div className="requests-section">
        <h3>Outgoing Requests</h3>
        {outgoing.length === 0 ? (
          <p>No outgoing requests.</p>
        ) : (
          <ul className="requests-list">
            {outgoing.map((req) => (
              <li key={req._id} className="request-card">
                <p>
                  You requested{" "}
                  <em>{req.theirSlot?.title || "a slot"}</em> from{" "}
                  <strong>{req.receiver?.name || "Unknown"}</strong>
                </p>
                <p>
                  Status: <strong>{req.status || "pending"}</strong>
                </p>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
