"""
Database Seeding Script for Bengaluru Real Estate Platform.
Populates all 9 relational tables with verified & synthetic benchmark data.
"""

import os
import sys
import json
from datetime import datetime

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.app.database.connection import engine, SessionLocal, Base
from backend.app.models.entities import (
    Locality, Property, PropertyPrice, HistoricalMarketData,
    RentalData, Infrastructure, MarketIndicator, ModelRegistryRecord
)

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
PROCESSED_DIR = os.path.join(DATA_DIR, "processed")
SYNTHETIC_DIR = os.path.join(DATA_DIR, "synthetic")
MODELS_DIR = os.path.join(BASE_DIR, "models")

def seed():
    print("Initializing Database schema tables...")
    Base.metadata.create_all(bind=engine)
    db = SessionLocal()

    try:
        # 1. Seed Localities
        loc_file = os.path.join(PROCESSED_DIR, "bengaluru_localities.json")
        with open(loc_file, "r", encoding="utf-8") as f:
            localities_data = json.load(f)

        print(f"Seeding {len(localities_data)} localities...")
        for loc in localities_data:
            existing = db.query(Locality).filter_by(locality_id=loc["id"]).first()
            if not existing:
                locality_obj = Locality(
                    locality_id=loc["id"],
                    locality_name=loc["name"],
                    city="Bengaluru",
                    latitude=loc["lat"],
                    longitude=loc["lng"],
                    zone=loc["zone"],
                    admin_area=loc["admin_area"],
                    description=loc.get("description", ""),
                    base_price_sqft=loc.get("base_price_sqft_2026", 10000),
                    rental_yield=loc.get("rental_yield", 4.0),
                    growth_score=loc.get("growth_score", 80.0),
                    risk_category=loc.get("risk_category", "Low"),
                    risk_score=loc.get("risk_score", 25.0),
                    demand_index=loc.get("demand_index", 85.0),
                    supply_index=loc.get("supply_index", 70.0),
                    market_balance=loc.get("market_balance", "High-Demand / High-Supply")
                )
                db.add(locality_obj)

                # Add corresponding market indicator record
                ind_obj = MarketIndicator(
                    locality_id=loc["id"],
                    observation_date=datetime.now().strftime("%Y-%m-%d"),
                    demand_index=loc.get("demand_index", 85.0),
                    supply_index=loc.get("supply_index", 70.0),
                    rental_yield=loc.get("rental_yield", 4.0),
                    price_volatility=round(loc.get("risk_score", 25.0) / 4.0, 2),
                    infrastructure_accessibility=round(max(40.0, 100.0 - (loc.get("nearest_metro_km", 2.0) * 12.0)), 2),
                    market_liquidity=round((loc.get("demand_index", 80.0) + loc.get("supply_index", 70.0)) / 2.0, 2),
                    market_balance=loc.get("market_balance", "High-Demand / High-Supply"),
                    risk_score=loc.get("risk_score", 25.0),
                    risk_category=loc.get("risk_category", "Low")
                )
                db.add(ind_obj)

        db.commit()

        # 2. Seed Infrastructure
        infra_file = os.path.join(PROCESSED_DIR, "bengaluru_infrastructure.json")
        with open(infra_file, "r", encoding="utf-8") as f:
            infra_data = json.load(f)

        print(f"Seeding {len(infra_data)} infrastructure landmarks...")
        for inf in infra_data:
            existing = db.query(Infrastructure).filter_by(infrastructure_id=inf["id"]).first()
            if not existing:
                inf_obj = Infrastructure(
                    infrastructure_id=inf["id"],
                    infrastructure_name=inf["name"],
                    infrastructure_type=inf["type"],
                    latitude=inf["lat"],
                    longitude=inf["lng"],
                    development_status=inf["status"],
                    completion_date=str(inf.get("completion_year", "2024")),
                    impact_radius_km=inf.get("impact_radius_km", 5.0)
                )
                db.add(inf_obj)
        db.commit()

        # 3. Seed Historical Market Data (10-year series)
        hist_file = os.path.join(PROCESSED_DIR, "bengaluru_historical_10yr.json")
        with open(hist_file, "r", encoding="utf-8") as f:
            hist_data = json.load(f)

        print(f"Seeding {len(hist_data)} historical market price points (2016-2026)...")
        hist_objects = []
        # Check if already seeded
        if db.query(HistoricalMarketData).count() == 0:
            for h in hist_data:
                hist_obj = HistoricalMarketData(
                    locality_id=h["locality_id"],
                    property_type=h["property_type"],
                    year=h["year"],
                    average_price=h["avg_price_per_sqft"],
                    median_price=h["median_price_per_sqft"],
                    minimum_price=h["min_price_per_sqft"],
                    maximum_price=h["max_price_per_sqft"],
                    rental_yield=h["rental_yield_pct"],
                    appreciation_rate=h["yoy_appreciation_pct"],
                    listing_volume=h.get("listing_volume", 1000),
                    available_inventory=h.get("available_inventory", 1500),
                    annual_volatility=h.get("annual_volatility", 5.0),
                    data_source=h["data_source"],
                    is_estimated=h.get("is_estimated", False)
                )
                hist_objects.append(hist_obj)
            db.bulk_save_objects(hist_objects)
            db.commit()

        # 4. Seed Properties, Property Prices & Rental Data
        prop_file = os.path.join(SYNTHETIC_DIR, "bengaluru_properties_dev.json")
        with open(prop_file, "r", encoding="utf-8") as f:
            prop_data = json.load(f)

        print(f"Seeding {len(prop_data)} property records & price transactions...")
        if db.query(Property).count() == 0:
            for p in prop_data:
                p_obj = Property(
                    property_id=p["property_id"],
                    locality_id=p["locality_id"],
                    property_type=p["property_type"],
                    property_area=p["property_area"],
                    bedrooms=p["bedrooms"],
                    bathrooms=p["bathrooms"],
                    property_age=p["property_age"],
                    floor=p["floor"],
                    furnishing=p["furnishing"],
                    amenities=p["amenities"],
                    latitude=p["latitude"],
                    longitude=p["longitude"],
                    dist_metro_km=p.get("dist_metro_km", 1.5),
                    dist_techpark_km=p.get("dist_techpark_km", 2.0),
                    dist_airport_km=p.get("dist_airport_km", 35.0),
                    data_source=p["data_source"]
                )
                db.add(p_obj)

                # Price record
                pr_obj = PropertyPrice(
                    property_id=p["property_id"],
                    total_price=p["price"],
                    price_per_sqft=p["price_per_sqft"],
                    price_type=p["price_type"],
                    observation_date=p.get("transaction_date") or p.get("listing_date"),
                    data_source=p["data_source"],
                    data_quality_indicator=p["data_quality"]
                )
                db.add(pr_obj)

                # Rental record if applicable
                if p.get("monthly_rent", 0) > 0:
                    r_obj = RentalData(
                        property_id=p["property_id"],
                        monthly_rent=p["monthly_rent"],
                        rental_date=p.get("listing_date"),
                        furnishing_status=p["furnishing"],
                        rental_source=p["data_source"]
                    )
                    db.add(r_obj)

            db.commit()

        # 5. Seed Model Registry Records
        reg_file = os.path.join(MODELS_DIR, "model_registry", "registry.json")
        if os.path.exists(reg_file):
            with open(reg_file, "r", encoding="utf-8") as f:
                reg_data = json.load(f)
            for m_key, m_val in reg_data.items():
                m_id = f"mod-{m_key}"
                existing = db.query(ModelRegistryRecord).filter_by(model_id=m_id).first()
                if not existing:
                    reg_obj = ModelRegistryRecord(
                        model_id=m_id,
                        model_name=m_val.get("model_name", m_key),
                        model_version=m_val.get("version", "1.0.0"),
                        training_date=datetime.now(),
                        dataset_version="bengaluru-corpus-v1.0",
                        evaluation_metrics=json.dumps(m_val),
                        model_artifact_location=f"models/{m_key}/model.pth",
                        is_active=True
                    )
                    db.add(reg_obj)
            db.commit()

        print("Database Seeding Completed Successfully!")

    except Exception as e:
        db.rollback()
        print(f"Error seeding database: {e}")
        raise e
    finally:
        db.close()

if __name__ == "__main__":
    seed()
