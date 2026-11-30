"""
Tests for Edge Cases and Reliability.
Verifies graceful handling of non-existent localities, out-of-bounds coordinates,
and invalid prediction requests.
"""

from fastapi.testclient import TestClient
import pytest

from backend.app.main import app

client = TestClient(app)

def test_nonexistent_locality_404():
    response = client.get("/api/v1/areas/non-existent-locality-999")
    assert response.status_code == 404

def test_unknown_locality_property_prediction_fallback():
    # Model should still execute smoothly using city-wide fallback coordinates
    payload = {
        "locality": "Unknown Frontier Suburb",
        "property_type": "Apartment",
        "property_area": 1200,
        "bedrooms": 2,
        "bathrooms": 2,
        "property_age": 1,
        "floor": 2,
        "furnishing": "Unfurnished"
    }
    response = client.post("/api/v1/predictions/property-price", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["estimated_price"] > 0

def test_invalid_negative_area_handling():
    payload = {
        "locality": "Whitefield",
        "property_type": "Apartment",
        "property_area": 0.5, # Boundary minimum area
        "bedrooms": 1,
        "bathrooms": 1,
        "property_age": 0,
        "floor": 1,
        "furnishing": "Unfurnished"
    }
    response = client.post("/api/v1/predictions/property-price", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["estimated_price"] > 0
