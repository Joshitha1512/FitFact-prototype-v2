import React, { useState, useEffect } from "react";
import axios from "axios";
import "../styles/History.css";

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const token = localStorage.getItem("token");

  // Fetch claims from backend
  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await axios.get("http://127.0.0.1:8000/history", {
        headers: { Authorization: `Bearer ${token}` },
      });

      const rawHistory = res.data.history || [];

      // Merge claims: keep latest verdict, attach any feedback
      const mergedHistoryMap = {};

      rawHistory.forEach((c) => {
        const existing = mergedHistoryMap[c.claim];

        if (!existing) {
          mergedHistoryMap[c.claim] = { ...c };
        } else {
          // Always keep the latest verdict (non-pending preferred)
          if (c.verdict && c.verdict.toLowerCase() !== "pending") {
            mergedHistoryMap[c.claim].verdict = c.verdict;
            mergedHistoryMap[c.claim].confidence = c.confidence;
            mergedHistoryMap[c.claim].explanation = c.explanation;
          }
          // Attach feedback if exists
          if (c.feedback) {
            mergedHistoryMap[c.claim].feedback = c.feedback;
          }
        }
      });

      const mergedHistory = Object.values(mergedHistoryMap).sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      );

      setHistory(mergedHistory);
    } catch (err) {
      console.error("Failed to fetch history:", err.response || err);
      alert("Failed to fetch history. Make sure backend is running.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchHistory();
  }, [token]);

  // Clear history permanently from backend
  const handleClearHistory = async () => {
    if (!window.confirm("Are you sure you want to clear all history?")) return;
    try {
      await axios.delete("http://127.0.0.1:8000/history", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setHistory([]);
    } catch (err) {
      console.error("Failed to clear history:", err.response || err);
      alert("Failed to clear history.");
    }
  };

  if (loading) return <p>Loading history...</p>;

  return (
    <div className="history-container">
      <h1>Your Claim Analysis History</h1>

      {history.length > 0 && (
        <button
          onClick={handleClearHistory}
          style={{ marginBottom: "20px", padding: "10px", cursor: "pointer" }}
        >
          Clear All
        </button>
      )}

      {history.length === 0 ? (
        <p>No history available. Analyze some claims to see them here.</p>
      ) : (
        history.map((claim) => (
          <div key={claim.id} className="history-card">
            <h3>Claim:</h3>
            <p>{claim.claim}</p>

            <h4>Verdict:</h4>
            <p>{claim.verdict}</p>

            <h4>Confidence:</h4>
            <p>{claim.confidence !== null ? `${claim.confidence}%` : "N/A"}</p>

            <h4>Explanation:</h4>
            <p>{claim.explanation}</p>

            {claim.feedback && (
              <>
                <h4>Feedback:</h4>
                <p>{claim.feedback}</p>
              </>
            )}

            <h5>Analyzed on:</h5>
            <p>{new Date(claim.created_at+"Z").toLocaleString()}</p>
          </div>
        ))
      )}
    </div>
  );
};

export default History;
