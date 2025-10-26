import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Analyze.css";

const Analyze = () => {
  const [claim, setClaim] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const handleAnalyze = async () => {
    if (!claim.trim()) return;
    setLoading(true);
    setResult(null);

    try {
      // 1. Analyze claim
      const res = await axios.post(
        "http://127.0.0.1:8000/analyze",
        { claim },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      const analyzedClaim = {
        claim: res.data.claim,
        explanation: res.data.explanation,
        verdict: res.data.verdict,
        confidence: res.data.confidence,
        tempId: res.data.id, // temporary ID from analysis
      };

      // 2. Store claim in backend
      const storeRes = await axios.post(
        "http://127.0.0.1:8000/store",
        {
          claim: analyzedClaim.claim,
          explanation: analyzedClaim.explanation,
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // 3. Use stored claim ID for feedback
      analyzedClaim.id = storeRes.data.claim_id;

      setResult(analyzedClaim);

    } catch (err) {
      console.error("Analysis failed:", err.response || err);
      alert(
        "Failed to analyze claim. Ensure backend is running and you are logged in."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="analyze-container">
      <h1>Claim Analyzer</h1>
      <textarea
        placeholder="Enter your fitness claim..."
        value={claim}
        onChange={(e) => setClaim(e.target.value)}
        rows="4"
      />
      <button onClick={handleAnalyze} disabled={loading}>
        {loading ? "Analyzing..." : "Analyze Claim"}
      </button>

      {result && (
        <div className="result-card">
          <h2>Claim:</h2>
          <p>{result.claim}</p>

          <div className="feature-row">
            <div className="feature">
              <h3>Verdict</h3>
              <p>{result.verdict}</p>
            </div>
            <div className="feature">
              <h3>Confidence</h3>
              <p>{result.confidence}</p>
            </div>
          </div>

          <div className="info-card">
            <h3>Explanation</h3>
            <p>
              {result.explanation.split("**Trusted Sources:**")[0].trim()}
            </p>
            {result.explanation.includes("**Trusted Sources:**") && (
              <div>
                <h4>Trusted Sources:</h4>
                <ul>
                  {result.explanation
                    .split("**Trusted Sources:**")[1]
                    .split("\n")
                    .filter((line) => line.trim())
                    .map((src, idx) => (
                      <li key={idx}>{src.replace(/^\d+\.\s*/, "")}</li>
                    ))}
                </ul>
              </div>
            )}
          </div>

          <div className="feedback-btn-container">
            <button
              className="feedback-btn"
              onClick={() => navigate(`/feedback/${result.id}`)}
            >
              Give Feedback
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default Analyze;
