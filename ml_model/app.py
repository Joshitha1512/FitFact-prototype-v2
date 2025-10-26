from flask import Flask, request, jsonify
from model_integration import classify_claim

app = Flask(__name__)

@app.route("/", methods=["GET", "POST"])
def index():
    result = None
    if request.method == "POST":
        claim = request.form["claim"]
        verdict, confidence = classify_claim(claim)
        result = f"Verdict: {verdict} (Confidence: {confidence})"
    return "ML Model Flask Server Running"

# --- New API endpoint for FastAPI ---
@app.route("/predict", methods=["POST"])
def predict():
    try:
        data = request.get_json()
        claim = data.get("claim")
        if not claim:
            return jsonify({"error": "No claim provided"}), 400

        verdict, confidence = classify_claim(claim)
        return jsonify({
            "verdict": verdict,
            "confidence": confidence
        })

    except Exception as e:
        return jsonify({"error": str(e)}), 500

if __name__ == "__main__":
    app.run(debug=True, port=5000)
