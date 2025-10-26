from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from db import get_db, Claim
from routes.auth_routes import get_current_user, User

router = APIRouter()

# Store a claim
@router.post("/store")
def store_claim(claim: dict, db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    claim_text = claim.get("claim")
    explanation = claim.get("explanation", "")

    if not claim_text:
        raise HTTPException(status_code=400, detail="Claim text is required")

    new_claim = Claim(
        claim_text=claim_text,
        explanation=explanation
    )
    db.add(new_claim)
    db.commit()
    db.refresh(new_claim)
    return {"message": "Claim stored successfully", "claim_id": new_claim.id}


# Get all claims
@router.get("/history")
def get_history(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    claims = db.query(Claim).all()
    return {"history": [
        {
            "id": c.id,
            "claim": c.claim_text,
            "explanation": c.explanation,
            "verdict": c.verdict,
            "confidence": c.confidence,
            "feedback": c.feedback,
            "created_at": c.created_at
        } for c in claims
    ]}
@router.delete("/history")
def clear_history(db: Session = Depends(get_db), user: User = Depends(get_current_user)):
    # Delete all claims for the logged-in user
    deleted = db.query(Claim).delete()
    db.commit()
    return {"message": f"{deleted} claim(s) deleted successfully"}
