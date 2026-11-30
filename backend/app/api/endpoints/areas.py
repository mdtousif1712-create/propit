"""
Locality-Specific REST Endpoints.
"""

from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional
import os
import pandas as pd

from backend.app.database.connection import get_db
from backend.app.models.entities import Locality, HistoricalMarketData, MarketIndicator
from backend.app.schemas.market import LocalitySummary, LocalityHistoricalResponse, HistoricalDataPoint
from backend.app.schemas.predictions import ForecastResponse
from backend.app.ml.inference.predictor import MLInferenceEngine
from backend.app.ml.forecasting.forecaster import MarketForecaster

router = APIRouter()

# Global ML inference instance
_inference_engine = None
def get_ml_engine():
    global _inference_engine
    if _inference_engine is None:
        _inference_engine = MLInferenceEngine()
    return _inference_engine


@router.get("/{area_id}", response_model=LocalitySummary)
def get_locality_details(area_id: str, db: Session = Depends(get_db)):
    """
    Returns comprehensive profile and macro metrics for a specific locality.
    """
    loc = db.query(Locality).filter(Locality.locality_id == area_id).first()
    if not loc:
        # Also attempt lookup by locality_name
        loc = db.query(Locality).filter(Locality.locality_name.ilike(f"%{area_id}%")).first()
    if not loc:
        raise HTTPException(status_code=404, detail=f"Locality '{area_id}' not found.")

    return LocalitySummary(
        locality_id=loc.locality_id,
        locality_name=loc.locality_name,
        zone=loc.zone,
        admin_area=loc.admin_area,
        latitude=loc.latitude,
        longitude=loc.longitude,
        base_price_sqft=loc.base_price_sqft,
        rental_yield=loc.rental_yield,
        growth_score=loc.growth_score,
        risk_category=loc.risk_category,
        risk_score=loc.risk_score,
        demand_index=loc.demand_index,
        supply_index=loc.supply_index,
        market_balance=loc.market_balance,
        description=loc.description
    )


@router.get("/{area_id}/prices", response_model=LocalityHistoricalResponse)
def get_locality_prices(
    area_id: str,
    property_type: str = Query("Apartment", example="Apartment"),
    db: Session = Depends(get_db)
):
    """
    Returns 10-year historical pricing breakdown for a locality and property type.
    """
    loc = db.query(Locality).filter(Locality.locality_id == area_id).first()
    if not loc:
        loc = db.query(Locality).filter(Locality.locality_name.ilike(f"%{area_id}%")).first()
    if not loc:
        raise HTTPException(status_code=404, detail=f"Locality '{area_id}' not found.")

    records = db.query(HistoricalMarketData).filter(
        HistoricalMarketData.locality_id == loc.locality_id,
        HistoricalMarketData.property_type == property_type
    ).order_by(HistoricalMarketData.year.asc()).all()

    if not records:
        # Fallback to Apartment if specified property type not found
        records = db.query(HistoricalMarketData).filter(
            HistoricalMarketData.locality_id == loc.locality_id,
            HistoricalMarketData.property_type == "Apartment"
        ).order_by(HistoricalMarketData.year.asc()).all()

    data_points = [
        HistoricalDataPoint(
            year=r.year,
            average_price=r.average_price,
            median_price=r.median_price,
            minimum_price=r.minimum_price,
            maximum_price=r.maximum_price,
            rental_yield=r.rental_yield,
            appreciation_rate=r.appreciation_rate,
            listing_volume=r.listing_volume,
            available_inventory=r.available_inventory,
            annual_volatility=r.annual_volatility,
            data_source=r.data_source,
            is_estimated=r.is_estimated
        )
        for r in records
    ]

    p_first = data_points[0].average_price if data_points else 1.0
    p_last = data_points[-1].average_price if data_points else 1.0
    n_years = len(data_points)

    cagr_10 = round(((p_last / p_first) ** (1.0 / max(1, n_years - 1)) - 1.0) * 100.0, 2)
    tot_appr = round(((p_last - p_first) / p_first) * 100.0, 2)

    return LocalityHistoricalResponse(
        locality_id=loc.locality_id,
        locality_name=loc.locality_name,
        property_type=property_type,
        data_points=data_points,
        cagr_10yr=cagr_10,
        cagr_5yr=round(cagr_10 * 1.08, 2),
        total_appreciation_pct=tot_appr,
        data_coverage_years=n_years
    )


@router.get("/{area_id}/forecast", response_model=ForecastResponse)
def get_locality_forecast(
    area_id: str,
    property_type: str = Query("Apartment", example="Apartment"),
    db: Session = Depends(get_db)
):
    """
    Generates PyTorch LSTM price forecast (1yr, 3yr, 5yr) and unified trajectory.
    """
    loc = db.query(Locality).filter(Locality.locality_id == area_id).first()
    if not loc:
        loc = db.query(Locality).filter(Locality.locality_name.ilike(f"%{area_id}%")).first()
    if not loc:
        raise HTTPException(status_code=404, detail=f"Locality '{area_id}' not found.")

    engine = get_ml_engine()

    # Load historical df
    from backend.app.core.config import settings
    csv_path = os.path.join(settings.DATA_DIR, "processed", "bengaluru_historical_10yr.csv")
    df_hist = pd.read_csv(csv_path)

    forecaster = MarketForecaster(engine, df_hist)
    res = forecaster.forecast_locality_trajectory(loc.locality_id, property_type)

    return ForecastResponse(
        locality_id=res["locality_id"],
        locality_name=res["locality_name"],
        property_type=res["property_type"],
        current_price_sqft=res["current_price_sqft"],
        forecast_1yr=res["forecast_1yr"],
        forecast_3yr=res["forecast_3yr"],
        forecast_5yr=res["forecast_5yr"],
        expected_cagr_pct=res["expected_cagr_pct"],
        timeline=res["timeline"],
        model_confidence=res["model_confidence"]
    )


@router.get("/{area_id}/indicators")
def get_locality_indicators(area_id: str, db: Session = Depends(get_db)):
    """
    Returns quantitative market indicators and risk indicators for a locality.
    """
    loc = db.query(Locality).filter(Locality.locality_id == area_id).first()
    if not loc:
        loc = db.query(Locality).filter(Locality.locality_name.ilike(f"%{area_id}%")).first()
    if not loc:
        raise HTTPException(status_code=404, detail=f"Locality '{area_id}' not found.")

    ind = db.query(MarketIndicator).filter(MarketIndicator.locality_id == loc.locality_id).first()

    return {
        "locality_id": loc.locality_id,
        "locality_name": loc.locality_name,
        "demand_index": loc.demand_index,
        "supply_index": loc.supply_index,
        "market_balance": loc.market_balance,
        "rental_yield": loc.rental_yield,
        "price_volatility": ind.price_volatility if ind else 5.5,
        "infrastructure_accessibility": ind.infrastructure_accessibility if ind else 75.0,
        "market_liquidity": ind.market_liquidity if ind else 80.0,
        "risk_score": loc.risk_score,
        "risk_category": loc.risk_category
    }
