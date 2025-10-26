import React, { useState } from "react";
import axios from "axios";

const ClaimAnalyzer = () => {
  const [claim, setClaim] = useState("");
  const [result, setResult] = useState(null);

  const handleAnalyze = async () => {
    if (!claim) return;

    try {
      // Call Gemini API
      const res = await axios.post("http://localhost:8000/analyze", { claim });
      setResult(res.data);

      // Store analyzed claim in backend
      // ClaimAnalyzer.js — after receiving Gemini API result
    await axios.post("http://localhost:8000/store", {
        claim, // same text
        explanation: res.data.explanation,
        verdict: res.data.verdict,
        confidence: res.data.confidence
    });


    } catch (err) {
      console.error("Error analyzing claim:", err);
      alert("Analysis failed. Make sure backend is running.");
    }
  };

  return (
    <div className="analyzer-container">
      <h2>Claim Analyzer</h2>
      <textarea
        value={claim}
        onChange={(e) => setClaim(e.target.value)}
        placeholder="Enter claim here..."
        rows={4}
        style={{ width: "100%", padding: "10px" }}
      />
      <button
        onClick={handleAnalyze}
        style={{ marginTop: "10px", padding: "10px 16px" }}
      >
        Analyze
      </button>

      {result && (
        <div className="result-container" style={{ marginTop: "20px" }}>
          <p><strong>Verdict:</strong> {result.verdict}</p>
          <p><strong>Confidence:</strong> {result.confidence}%</p>
          <p><strong>Explanation:</strong> {result.explanation}</p>
        </div>
      )}
    </div>
  );
};

export default ClaimAnalyzer;
