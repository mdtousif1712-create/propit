"""
Main FastAPI Application Entrypoint for Bengaluru Real Estate Intelligence Platform.
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import uvicorn
import os

from backend.app.core.config import settings
from backend.app.api.router import api_router
from backend.app.database.connection import engine, Base
from backend.app.ml.inference.predictor import MLInferenceEngine

# Pre-load ML engine on startup
ml_engine = None

@asynccontextmanager
async def lifespan(app: FastAPI):
    global ml_engine
    print("="*60)
    print("STARTING BENGALURU REAL ESTATE INTELLIGENCE BACKEND")
    print("="*60)
    # Ensure database schema is created
    Base.metadata.create_all(bind=engine)
    # Preload PyTorch inference models
    try:
        ml_engine = MLInferenceEngine()
        print("PyTorch Deep Learning Engine loaded successfully.")
    except Exception as e:
        print(f"Warning: ML Engine pre-loading deferred: {e}")
    yield
    print("Shutting down Bengaluru Real Estate Intelligence Backend.")

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Deep Learning-Powered Real Estate Market Analysis, Prediction & Investment Intelligence System for Bengaluru, Karnataka, India.",
    lifespan=lifespan
)

# Enable CORS for Frontend Development
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Mount API V1
app.include_router(api_router, prefix=settings.API_V1_STR)

@app.get("/health")
@app.get("/api/health")
def health_check():
    global ml_engine
    if ml_engine is None:
        try:
            ml_engine = MLInferenceEngine()
        except Exception:
            pass
    return {
        "status": "healthy",
        "service": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "models_loaded": ml_engine is not None and ml_engine.price_model is not None
    }

@app.get("/")
@app.get("/api")
def root():
    return {
        "platform": settings.PROJECT_NAME,
        "docs_url": "/docs",
        "api_v1": settings.API_V1_STR
    }

if __name__ == "__main__":
    uvicorn.run("backend.app.main:app", host="0.0.0.0", port=8000, reload=True)
