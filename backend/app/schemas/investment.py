"""
Pydantic Schemas for Investment Intelligence & Comparison.
"""

from typing import List, Optional, Dict, Any
from pydantic import BaseModel

class InvestmentRankingItem(BaseModel):
    rank: int
    locality_id: str
    locality_name: str
    zone: str
    score: float
    base_price_sqft: float
    rental_yield: float
    growth_score: float
    risk_score: float
    risk_category: str
    demand_index: float
    supply_index: float
    nearest_metro_km: float
    nearest_techpark_km: float
    strategy_recommendation: str
    key_catalysts: List[str]

class InvestmentRankingsResponse(BaseModel):
    strategy: str
    strategy_description: str
    scoring_methodology: str
    total_localities: int
    rankings: List[InvestmentRankingItem]

class LocalityComparisonItem(BaseModel):
    locality_id: str
    locality_name: str
    zone: str
    base_price_sqft: float
    rental_yield: float
    growth_score: float
    risk_score: float
    risk_category: str
    demand_index: float
    supply_index: float
    nearest_metro_km: float
    nearest_techpark_km: float
    airport_dist_km: float
    market_balance: str
    cagr_10yr: float

class LocalityComparisonResponse(BaseModel):
    localities: List[LocalityComparisonItem]
    metrics_summary: Dict[str, Any]
