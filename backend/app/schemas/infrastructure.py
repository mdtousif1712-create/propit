"""
Pydantic Schemas for Infrastructure and Proximity Impact.
"""

from typing import List, Optional
from pydantic import BaseModel

class InfrastructureItem(BaseModel):
    infrastructure_id: str
    infrastructure_name: str
    infrastructure_type: str
    latitude: float
    longitude: float
    development_status: str
    completion_date: Optional[str] = None
    impact_radius_km: float
    distance_km: Optional[float] = None

class LocalityInfrastructureResponse(BaseModel):
    locality_id: str
    locality_name: str
    latitude: float
    longitude: float
    nearest_metro: Optional[InfrastructureItem] = None
    nearest_techpark: Optional[InfrastructureItem] = None
    nearby_infrastructure: List[InfrastructureItem]
    infrastructure_density_score: float

class InfrastructureImpactSummary(BaseModel):
    infrastructure_type: str
    operational_count: int
    under_construction_count: int
    proposed_count: int
    avg_price_impact_pct: float
    appreciation_multiplier: float
    summary: str
