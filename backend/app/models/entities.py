"""
SQLAlchemy ORM Entities for Bengaluru Real Estate Platform.
Maps exactly to the 9 specified database tables.
"""

from sqlalchemy import (
    Column, String, Integer, Float, Boolean, Date, DateTime, Text, ForeignKey
)
from sqlalchemy.orm import relationship
from datetime import datetime

from backend.app.database.connection import Base

class Locality(Base):
    __tablename__ = "localities"

    locality_id = Column(String(64), primary_key=True, index=True)
    locality_name = Column(String(128), nullable=False, index=True)
    city = Column(String(64), default="Bengaluru")
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    zone = Column(String(64), nullable=False)
    admin_area = Column(String(128), nullable=False)
    description = Column(Text, nullable=True)
    base_price_sqft = Column(Float, default=10000.0)
    rental_yield = Column(Float, default=4.0)
    growth_score = Column(Float, default=80.0)
    risk_category = Column(String(32), default="Low")
    risk_score = Column(Float, default=25.0)
    demand_index = Column(Float, default=85.0)
    supply_index = Column(Float, default=70.0)
    market_balance = Column(String(64), default="High-Demand / High-Supply")
    created_at = Column(DateTime, default=datetime.utcnow)

    # Relationships
    properties = relationship("Property", back_populates="locality_rel", cascade="all, delete-orphan")
    historical_records = relationship("HistoricalMarketData", back_populates="locality_rel", cascade="all, delete-orphan")
    market_indicators = relationship("MarketIndicator", back_populates="locality_rel", cascade="all, delete-orphan")


class Property(Base):
    __tablename__ = "properties"

    property_id = Column(String(64), primary_key=True, index=True)
    locality_id = Column(String(64), ForeignKey("localities.locality_id"), nullable=False, index=True)
    property_type = Column(String(64), nullable=False, index=True) # 'Apartment', 'Villa', 'Land'
    property_area = Column(Float, nullable=False)
    bedrooms = Column(Integer, default=0)
    bathrooms = Column(Integer, default=0)
    property_age = Column(Integer, default=0)
    floor = Column(Integer, default=0)
    furnishing = Column(String(64), default="Unfurnished")
    amenities = Column(Text, nullable=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    dist_metro_km = Column(Float, default=1.0)
    dist_techpark_km = Column(Float, default=2.0)
    dist_airport_km = Column(Float, default=35.0)
    data_source = Column(String(128), nullable=False) # 'karnataka_rera', 'synthetic_dev'
    created_at = Column(DateTime, default=datetime.utcnow)

    locality_rel = relationship("Locality", back_populates="properties")
    prices = relationship("PropertyPrice", back_populates="property_rel", cascade="all, delete-orphan")
    rentals = relationship("RentalData", back_populates="property_rel", cascade="all, delete-orphan")


class PropertyPrice(Base):
    __tablename__ = "property_prices"

    price_record_id = Column(Integer, primary_key=True, autoincrement=True)
    property_id = Column(String(64), ForeignKey("properties.property_id"), nullable=False, index=True)
    total_price = Column(Float, nullable=False)
    price_per_sqft = Column(Float, nullable=False)
    price_type = Column(String(64), nullable=False) # 'verified_transaction', 'asking_price_listing', 'estimated_synthetic'
    observation_date = Column(String(32), nullable=False)
    data_source = Column(String(128), nullable=False)
    data_quality_indicator = Column(String(64), nullable=False) # 'high', 'medium', 'synthetic'
    created_at = Column(DateTime, default=datetime.utcnow)

    property_rel = relationship("Property", back_populates="prices")


class HistoricalMarketData(Base):
    __tablename__ = "historical_market_data"

    id = Column(Integer, primary_key=True, autoincrement=True)
    locality_id = Column(String(64), ForeignKey("localities.locality_id"), nullable=False, index=True)
    property_type = Column(String(64), nullable=False)
    year = Column(Integer, nullable=False, index=True)
    average_price = Column(Float, nullable=False)
    median_price = Column(Float, nullable=False)
    minimum_price = Column(Float, nullable=False)
    maximum_price = Column(Float, nullable=False)
    rental_yield = Column(Float, nullable=False)
    appreciation_rate = Column(Float, nullable=False)
    listing_volume = Column(Integer, default=0)
    available_inventory = Column(Integer, default=0)
    annual_volatility = Column(Float, default=0.0)
    data_source = Column(String(128), nullable=False)
    is_estimated = Column(Boolean, default=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    locality_rel = relationship("Locality", back_populates="historical_records")


class RentalData(Base):
    __tablename__ = "rental_data"

    rental_record_id = Column(Integer, primary_key=True, autoincrement=True)
    property_id = Column(String(64), ForeignKey("properties.property_id"), nullable=False, index=True)
    monthly_rent = Column(Float, nullable=False)
    rental_date = Column(String(32), nullable=False)
    furnishing_status = Column(String(64), nullable=False)
    rental_source = Column(String(128), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    property_rel = relationship("Property", back_populates="rentals")


class Infrastructure(Base):
    __tablename__ = "infrastructure"

    infrastructure_id = Column(String(64), primary_key=True, index=True)
    infrastructure_name = Column(String(256), nullable=False)
    infrastructure_type = Column(String(128), nullable=False, index=True)
    latitude = Column(Float, nullable=False)
    longitude = Column(Float, nullable=False)
    development_status = Column(String(64), nullable=False) # 'Operational', 'Under Construction', 'Proposed'
    completion_date = Column(String(64), nullable=True)
    impact_radius_km = Column(Float, default=5.0)
    data_source = Column(String(128), default="Bengaluru Urban Development Authority")
    created_at = Column(DateTime, default=datetime.utcnow)


class MarketIndicator(Base):
    __tablename__ = "market_indicators"

    id = Column(Integer, primary_key=True, autoincrement=True)
    locality_id = Column(String(64), ForeignKey("localities.locality_id"), nullable=False, index=True)
    observation_date = Column(String(32), nullable=False)
    demand_index = Column(Float, nullable=False)
    supply_index = Column(Float, nullable=False)
    rental_yield = Column(Float, nullable=False)
    price_volatility = Column(Float, nullable=False)
    infrastructure_accessibility = Column(Float, nullable=False)
    market_liquidity = Column(Float, nullable=False)
    market_balance = Column(String(64), nullable=False)
    risk_score = Column(Float, nullable=False)
    risk_category = Column(String(32), nullable=False)
    created_at = Column(DateTime, default=datetime.utcnow)

    locality_rel = relationship("Locality", back_populates="market_indicators")


class ModelRegistryRecord(Base):
    __tablename__ = "model_registry"

    model_id = Column(String(64), primary_key=True)
    model_name = Column(String(128), nullable=False)
    model_version = Column(String(32), nullable=False)
    training_date = Column(DateTime, default=datetime.utcnow)
    dataset_version = Column(String(64), nullable=False)
    evaluation_metrics = Column(Text, nullable=False) # JSON encoded
    model_artifact_location = Column(String(512), nullable=False)
    is_active = Column(Boolean, default=True)
    created_at = Column(DateTime, default=datetime.utcnow)


class PredictionResult(Base):
    __tablename__ = "prediction_results"

    prediction_id = Column(Integer, primary_key=True, autoincrement=True)
    locality_id = Column(String(64), nullable=True)
    property_type = Column(String(64), nullable=False)
    model_id = Column(String(64), nullable=True)
    prediction_date = Column(DateTime, default=datetime.utcnow)
    predicted_price = Column(Float, nullable=False)
    forecast_duration = Column(String(32), default="current")
    lower_prediction_bound = Column(Float, nullable=False)
    upper_prediction_bound = Column(Float, nullable=False)
    model_uncertainty = Column(Float, nullable=False)
    input_features = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)
