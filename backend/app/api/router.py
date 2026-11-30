"""
Central API Router for FastAPI Backend.
Integrates all domain sub-routers under /api/v1.
"""

from fastapi import APIRouter

from backend.app.api.endpoints.market import router as market_router
from backend.app.api.endpoints.areas import router as areas_router
from backend.app.api.endpoints.predictions import router as predictions_router
from backend.app.api.endpoints.investments import router as investments_router
from backend.app.api.endpoints.infrastructure import router as infrastructure_router
from backend.app.api.endpoints.data import router as data_router
from backend.app.api.endpoints.sentiment import router as sentiment_router

api_router = APIRouter()

api_router.include_router(market_router, prefix="/market", tags=["Market"])
api_router.include_router(areas_router, prefix="/areas", tags=["Localities"])
api_router.include_router(predictions_router, prefix="/predictions", tags=["Predictions"])
api_router.include_router(investments_router, prefix="/investments", tags=["Investments"])
api_router.include_router(infrastructure_router, prefix="/infrastructure", tags=["Infrastructure"])
api_router.include_router(data_router, prefix="/data", tags=["Data"])
api_router.include_router(data_router, prefix="/reports", tags=["Reports"])
api_router.include_router(sentiment_router, prefix="/sentiment", tags=["Sentiment"])
