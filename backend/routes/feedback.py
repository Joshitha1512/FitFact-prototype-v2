from pydantic import BaseModel
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from db import get_db, Claim
from routes.auth_routes import get_current_user, User

router = APIRouter()

class FeedbackRequest(BaseModel):
    feedback: str

@router.post("/feedback/{claim_id}")
def give_feedback(
    claim_id: int,
    feedback_request: FeedbackRequest,
    db: Session = Depends(get_db),
    user: User = Depends(get_current_user)
):
    claim = db.query(Claim).filter(Claim.id == claim_id).first()
    if not claim:
        raise HTTPException(status_code=404, detail="Claim not found")

    claim.feedback = feedback_request.feedback
    db.commit()
    return {"message": "Feedback recorded successfully"}
