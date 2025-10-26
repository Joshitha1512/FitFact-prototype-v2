import React, { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "../styles/Feedback.css";

const Feedback = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const [feedback, setFeedback] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const token = localStorage.getItem("token");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!feedback.trim()) return alert("Please enter feedback before submitting.");

    try {
      setLoading(true);
      await axios.post(
        `http://127.0.0.1:8000/feedback/${id}`,
        { feedback },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSuccess(true);
      setTimeout(() => navigate("/history"), 1500);
    } catch (err) {
      console.error("Feedback error:", err.response || err);
      alert("Failed to submit feedback. Please ensure backend is running and you are logged in.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="center-container feedback-container">
      <h2>Give Feedback</h2>
      <form onSubmit={handleSubmit} className="feedback-form">
      <textarea
          placeholder="What did you think about the explanation?"
        value={feedback}
        onChange={(e) => setFeedback(e.target.value)}
          rows="6"
          required
        />
        <button type="submit" disabled={loading}>
          {loading ? "Submitting..." : "Submit Feedback"}
        </button>
      </form>
      {success && <p className="success-message">Feedback submitted successfully ✅</p>}
    </div>
  );
};

export default Feedback;
