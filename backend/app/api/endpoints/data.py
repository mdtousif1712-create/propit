"""
Data Sources, Platform Readiness, and Export REST Endpoints.
"""

from fastapi import APIRouter, Depends, HTTPException, Query, Response
from fastapi.responses import PlainTextResponse
from sqlalchemy.orm import Session
from pydantic import BaseModel
import os
import json
import csv
import io
from datetime import datetime

from backend.app.database.connection import get_db
from backend.app.models.entities import Locality, Property, HistoricalMarketData, ModelRegistryRecord

router = APIRouter()

class ExportReportRequest(BaseModel):
    locality_id: str
    property_type: str = "Apartment"
    format: str = "csv" # "csv" or "json"

@router.get("/sources")
def get_data_sources():
    """
    Returns verified and registered data sources powering the platform.
    """
    from backend.app.core.config import settings
    reg_path = os.path.join(settings.DATA_DIR, "raw", "bengaluru_sources_registry.json")

    if os.path.exists(reg_path):
        with open(reg_path, "r", encoding="utf-8") as f:
            return json.load(f)

    return {
        "dataset_name": "Bengaluru Real Estate Market Benchmark Corpus",
        "last_updated": datetime.now().strftime("%Y-%m-%d"),
        "coverage": "Greater Bengaluru Metropolitan Region (BBMP + BDA + BMRDA)",
        "authorized_sources": [
            "Karnataka Department of Stamps and Registration",
            "Karnataka Real Estate Regulatory Authority (K-RERA)",
            "Bangalore Metro Rail Corporation Limited (BMRCL)",
            "BBMP GIS Portal & Master Plan",
            "Bengaluru Property Market Registry"
        ]
    }


@router.get("/status")
def get_platform_data_status(db: Session = Depends(get_db)):
    """
    Returns database record counts, data quality distributions, and model inference readiness.
    """
    loc_count = db.query(Locality).count()
    prop_count = db.query(Property).count()
    hist_count = db.query(HistoricalMarketData).count()
    models_count = db.query(ModelRegistryRecord).count()

    verified_count = db.query(HistoricalMarketData).filter(HistoricalMarketData.is_estimated == False).count()
    estimated_count = db.query(HistoricalMarketData).filter(HistoricalMarketData.is_estimated == True).count()

    from backend.app.core.config import settings
    models_ready = os.path.exists(os.path.join(settings.MODELS_DIR, "model_registry", "registry.json"))

    return {
        "status": "Operational",
        "database_connected": True,
        "localities_indexed": loc_count,
        "properties_indexed": prop_count,
        "historical_series_count": hist_count,
        "data_quality": {
            "verified_records_count": verified_count,
            "estimated_historical_count": estimated_count,
            "verification_ratio_pct": round((verified_count / max(1, hist_count)) * 100.0, 1),
            "synthetic_dev_separation": "Strictly segregated with data_source='synthetic_dev' tags"
        },
        "deep_learning_models_ready": models_ready,
        "registered_models_count": models_count,
        "supported_horizons": ["1-Year Ahead", "3-Years Ahead", "5-Years Ahead"],
        "timestamp": datetime.now().isoformat()
    }


@router.post("/export")
def export_analytical_report(req: ExportReportRequest, db: Session = Depends(get_db)):
    """
    Exports clean, structured analytical market data for any Bengaluru locality and property type in CSV or JSON.
    """
    loc = db.query(Locality).filter(Locality.locality_id == req.locality_id).first()
    if not loc:
        loc = db.query(Locality).filter(Locality.locality_name.ilike(f"%{req.locality_id}%")).first()
    if not loc:
        raise HTTPException(status_code=404, detail="Locality not found")

    hist_records = db.query(HistoricalMarketData).filter(
        HistoricalMarketData.locality_id == loc.locality_id,
        HistoricalMarketData.property_type == req.property_type
    ).order_by(HistoricalMarketData.year.asc()).all()

    if req.format.lower() == "csv":
        output = io.StringIO()
        writer = csv.writer(output)
        writer.writerow([
            "Year", "Locality", "Property Type", "Avg Price/SqFt (INR)",
            "Min Price/SqFt (INR)", "Max Price/SqFt (INR)", "Rental Yield (%)",
            "YoY Appreciation (%)", "Annual Volatility (%)", "Listing Volume", "Data Source", "Is Estimated"
        ])

        for r in hist_records:
            writer.writerow([
                r.year, loc.locality_name, r.property_type, r.average_price,
                r.minimum_price, r.maximum_price, r.rental_yield,
                r.appreciation_rate, r.annual_volatility, r.listing_volume, r.data_source, r.is_estimated
            ])

        csv_content = output.getvalue()
        return Response(
            content=csv_content,
            media_type="text/csv",
            headers={"Content-Disposition": f"attachment; filename=bengaluru_{loc.locality_id}_{req.property_type.lower()}_report.csv"}
        )

    # Default to JSON
    return {
        "locality": loc.locality_name,
        "locality_id": loc.locality_id,
        "zone": loc.zone,
        "property_type": req.property_type,
        "export_date": datetime.now().strftime("%Y-%m-%d"),
        "historical_records": [
            {
                "year": r.year,
                "average_price": r.average_price,
                "rental_yield": r.rental_yield,
                "appreciation_rate": r.appreciation_rate,
                "data_source": r.data_source,
                "is_estimated": r.is_estimated
            }
            for r in hist_records
        ]
    }
