from fastapi import APIRouter, Depends, HTTPException
from pydantic import BaseModel
from google import generativeai as genai
from sqlalchemy.orm import Session
from db import Claim, get_db
from datetime import datetime
from routes.auth_routes import get_current_user
import requests
import os

router = APIRouter()

# Configure Gemini API
genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

# URL of your ML Flask API
ML_MODEL_URL = "http://127.0.0.1:5000/predict"

class ClaimRequest(BaseModel):
    claim: str

@router.post("/analyze")
def analyze_claim(request: ClaimRequest, user: dict = Depends(get_current_user), db: Session = Depends(get_db)):
    try:
        # Gemini API for explanation
        prompt = f"""
        Analyze this fitness or health-related claim factually and concisely:
        "{request.claim}"

        Output should include:
        - A short explanation (1 paragraph max)
        - 2 to 3 concise trusted sources (e.g., WHO, Mayo Clinic, Harvard Health, NIH)
        """
        model = genai.GenerativeModel("gemini-2.5-flash")
        response = model.generate_content(prompt)
        explanation = response.text.strip()

        # Call ML model for verdict and confidence
        try:
            ml_response = requests.post(ML_MODEL_URL, json={"claim": request.claim}, timeout=10)
            ml_response.raise_for_status()
            verdict_data = ml_response.json()
            verdict = verdict_data.get("verdict", "Pending")
            confidence = verdict_data.get("confidence", 0.0)
        except Exception as e:
            verdict = "Pending"
            confidence = 0.0

        # Save to DB
        new_claim = Claim(
            claim_text=request.claim,
            explanation=explanation,
            verdict=verdict,
            confidence=confidence,
            created_at=datetime.utcnow()
        )
        db.add(new_claim)
        db.commit()
        db.refresh(new_claim)

        # Return combined result
        return {
            "claim": request.claim,
            "explanation": explanation,
            "verdict": verdict,
            "confidence": confidence
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Analysis failed: {str(e)}")
