"""
Tests for ML Inference Engine and Uncertainty Bounds.
"""

import os
import pytest
from backend.app.ml.inference.predictor import MLInferenceEngine

def test_inference_engine_predictions():
    engine = MLInferenceEngine()
    assert engine.price_model is not None
    assert engine.pipeline is not None

    prop = {
        "locality": "Whitefield",
        "property_type": "Apartment",
        "property_area": 1250,
        "bedrooms": 2,
        "bathrooms": 2,
        "property_age": 3,
        "floor": 4,
        "furnishing": "Semi-Furnished",
        "dist_metro_km": 1.0,
        "dist_techpark_km": 1.5,
        "dist_airport_km": 39.0
    }

    res = engine.predict_property_price(prop)
    assert "estimated_price" in res
    assert res["estimated_price"] > 1000000 # Realistic INR valuation
    assert res["price_per_sqft"] > 4000
    assert res["lower_bound"] <= res["upper_bound"]
    assert res["uncertainty_percent"] >= 0
    assert len(res["contributing_factors"]) > 0

def test_rental_inference():
    engine = MLInferenceEngine()
    prop = {
        "locality": "Electronic City",
        "property_type": "Apartment",
        "property_area": 1100,
        "bedrooms": 2,
        "bathrooms": 2,
        "property_age": 2,
        "furnishing": "Semi-Furnished",
        "dist_metro_km": 0.8,
        "dist_techpark_km": 1.0
    }

    rent_res = engine.predict_rental_price(prop)
    assert rent_res["estimated_monthly_rent"] > 10000
    assert rent_res["gross_rental_yield_pct"] > 2.0
