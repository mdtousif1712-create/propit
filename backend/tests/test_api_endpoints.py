"""
Tests for FastAPI REST Endpoints using TestClient.
"""

from fastapi.testclient import TestClient
import pytest

from backend.app.main import app

client = TestClient(app)

def test_health_check():
    response = client.get("/health")
    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "healthy"
    assert data["models_loaded"] is True

def test_market_overview():
    response = client.get("/api/v1/market/overview")
    assert response.status_code == 200
    data = response.json()
    assert data["total_localities_analyzed"] >= 20
    assert data["average_price_sqft"] > 5000
    assert len(data["top_growth_localities"]) == 5

def test_market_areas():
    response = client.get("/api/v1/market/areas")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 20
    assert data[0]["locality_name"] != ""

def test_single_area():
    response = client.get("/api/v1/areas/loc-whitefield")
    assert response.status_code == 200
    data = response.json()
    assert data["locality_name"] == "Whitefield"

def test_area_prices():
    response = client.get("/api/v1/areas/loc-whitefield/prices?property_type=Apartment")
    assert response.status_code == 200
    data = response.json()
    assert len(data["data_points"]) >= 10
    assert data["cagr_10yr"] > 0

def test_area_forecast():
    response = client.get("/api/v1/areas/loc-whitefield/forecast?property_type=Apartment")
    assert response.status_code == 200
    data = response.json()
    assert data["forecast_1yr"] > 0
    assert data["forecast_5yr"] > data["current_price_sqft"]

def test_prediction_property_price():
    payload = {
        "locality": "Whitefield",
        "property_type": "Apartment",
        "property_area": 1400,
        "bedrooms": 3,
        "bathrooms": 3,
        "property_age": 2,
        "floor": 6,
        "furnishing": "Semi-Furnished"
    }
    response = client.post("/api/v1/predictions/property-price", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["estimated_price"] > 5000000
    assert data["confidence_level"] in ["High", "Moderate", "Cautionary"]

def test_prediction_rental_price():
    payload = {
        "locality": "Electronic City",
        "property_type": "Apartment",
        "property_area": 1200,
        "bedrooms": 2,
        "bathrooms": 2,
        "property_age": 4,
        "furnishing": "Semi-Furnished"
    }
    response = client.post("/api/v1/predictions/rental-price", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["estimated_monthly_rent"] > 10000

def test_investment_rankings():
    response = client.get("/api/v1/investments/rankings?strategy=capital_appreciation")
    assert response.status_code == 200
    data = response.json()
    assert len(data["rankings"]) >= 20
    assert data["rankings"][0]["rank"] == 1

def test_infrastructure_impact():
    response = client.get("/api/v1/infrastructure/impact")
    assert response.status_code == 200
    data = response.json()
    assert len(data) > 0

def test_data_status():
    response = client.get("/api/v1/data/status")
    assert response.status_code == 200
    data = response.json()
    assert data["deep_learning_models_ready"] is True
