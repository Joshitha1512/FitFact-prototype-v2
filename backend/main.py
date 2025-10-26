from dotenv import load_dotenv
from fastapi import FastAPI
import os
from google import generativeai as genai
from fastapi.middleware.cors import CORSMiddleware
from routes import analysis, storage, feedback
from routes.auth_routes import router as auth_router
import os

load_dotenv()

genai.configure(api_key=os.getenv("GOOGLE_API_KEY"))

app = FastAPI(title="FitFact")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],  # change to frontend origin in production
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include routers
app.include_router(auth_router)
app.include_router(analysis.router)
app.include_router(storage.router)
app.include_router(feedback.router)

@app.get("/")
def home():
    return {"message": "Welcome to FitFact- Intelligent Fitness Claim Verifier Backend!"}
