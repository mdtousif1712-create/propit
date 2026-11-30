"""
Pydantic Schemas for Deep Learning Price Valuation, Rental & Forecasts.
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class PropertyPriceRequest(BaseModel):
    locality: str = Field(..., example="Whitefield")
    property_type: str = Field("Apartment", example="Apartment") # Apartment, Villa, Land
    property_area: float = Field(..., example=1450.0)
    bedrooms: int = Field(3, example=3)
    bathrooms: int = Field(3, example=3)
    property_age: int = Field(2, example=2)
    floor: int = Field(6, example=6)
    furnishing: str = Field("Semi-Furnished", example="Semi-Furnished")
    latitude: Optional[float] = None
    longitude: Optional[float] = None
    dist_metro_km: Optional[float] = None
    dist_techpark_km: Optional[float] = None
    dist_airport_km: Optional[float] = None

class ContributingFactor(BaseModel):
    factor: str
    impact: str
    description: str

class PropertyPriceResponse(BaseModel):
    estimated_price: float
    price_per_sqft: float
    lower_bound: float
    upper_bound: float
    confidence_level: str
    uncertainty_percent: float
    std_dev_inr: float
    contributing_factors: List[ContributingFactor]
    model_version: str
    model_architecture: str
    locality: str
    property_type: str
    property_area: float

class RentalPriceRequest(BaseModel):
    locality: str = Field(..., example="Whitefield")
    property_type: str = Field("Apartment", example="Apartment")
    property_area: float = Field(..., example=1200.0)
    bedrooms: int = Field(2, example=2)
    bathrooms: int = Field(2, example=2)
    property_age: int = Field(3, example=3)
    furnishing: str = Field("Semi-Furnished", example="Semi-Furnished")
    price: Optional[float] = None

class RentalPriceResponse(BaseModel):
    estimated_monthly_rent: float
    estimated_annual_rent: float
    gross_rental_yield_pct: float
    rent_range_low: float
    rent_range_high: float
    rental_demand_indicator: str

class ForecastRequest(BaseModel):
    locality_id: str = Field(..., example="loc-whitefield")
    property_type: str = Field("Apartment", example="Apartment")

class ForecastTimelinePoint(BaseModel):
    year: int
    price_sqft: float
    lower_bound: float
    upper_bound: float
    is_forecast: bool
    data_source: str
    is_estimated: bool

class ForecastResponse(BaseModel):
    locality_id: str
    locality_name: str
    property_type: str
    current_price_sqft: float
    forecast_1yr: float
    forecast_3yr: float
    forecast_5yr: float
    expected_cagr_pct: float
    timeline: List[ForecastTimelinePoint]
    model_confidence: str
