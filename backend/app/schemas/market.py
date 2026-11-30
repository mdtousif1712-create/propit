"""
Pydantic Schemas for Market and Locality Data.
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel, Field

class LocalitySummary(BaseModel):
    locality_id: str
    locality_name: str
    zone: str
    admin_area: str
    latitude: float
    longitude: float
    base_price_sqft: float
    rental_yield: float
    growth_score: float
    risk_category: str
    risk_score: float
    demand_index: float
    supply_index: float
    market_balance: str
    description: Optional[str] = None

class MarketOverviewResponse(BaseModel):
    average_property_price: float
    median_property_price: float
    average_price_sqft: float
    bengaluru_10yr_cagr: float
    current_average_rental_yield: float
    market_demand_index: float
    market_supply_index: float
    market_balance: str
    price_volatility_score: float
    total_localities_analyzed: int
    top_growth_localities: List[LocalitySummary]
    top_rental_yield_localities: List[LocalitySummary]
    highest_risk_localities: List[LocalitySummary]
    most_affordable_localities: List[LocalitySummary]
    property_type_distribution: Dict[str, int]
    data_freshness_date: str

class HistoricalDataPoint(BaseModel):
    year: int
    average_price: float
    median_price: float
    minimum_price: float
    maximum_price: float
    rental_yield: float
    appreciation_rate: float
    listing_volume: int
    available_inventory: int
    annual_volatility: float
    data_source: str
    is_estimated: bool

class LocalityHistoricalResponse(BaseModel):
    locality_id: str
    locality_name: str
    property_type: str
    data_points: List[HistoricalDataPoint]
    cagr_10yr: float
    cagr_5yr: float
    total_appreciation_pct: float
    data_coverage_years: int
