# Bengaluru Real Estate Intelligence Platform — REST API Specification

**Base URL:** `http://localhost:8000/api/v1`  
**Interactive Docs (Swagger UI):** `http://localhost:8000/docs`  
**OpenAPI Specification:** `http://localhost:8000/openapi.json`

---

## 1. Health & System Status

### `GET /health`
Returns the operational health of the FastAPI backend and verifies whether the deep learning engine is loaded in memory.

* **Response (200 OK):**
```json
{
  "status": "healthy",
  "version": "1.0.0",
  "environment": "production",
  "models_loaded": true,
  "database": "connected"
}
```

---

## 2. Market Intelligence Endpoints

### `GET /api/v1/market/overview`
Returns high-level aggregate market indicators across all 22 Bengaluru micro-markets.

* **Response (200 OK):**
```json
{
  "total_properties": 2500,
  "average_price_sqft": 10425.5,
  "median_price_sqft": 9200.0,
  "min_price_sqft": 3800.0,
  "max_price_sqft": 28500.0,
  "average_rental_yield": 4.12,
  "top_growth_locality": "Devanahalli",
  "overall_sentiment": "Bullish",
  "property_type_breakdown": {
    "Apartment": {"count": 1450, "avg_price_sqft": 9850.0},
    "Villa": {"count": 450, "avg_price_sqft": 14200.0},
    "Land": {"count": 600, "avg_price_sqft": 7800.0}
  }
}
```

### `GET /api/v1/market/areas`
Returns a list of all Bengaluru micro-markets with geocoordinates, zoning, and key market stats.

* **Query Parameters:**
  - `zone` (optional, string): Filter by zone (e.g. `East`, `South`, `North`, `West`, `Central`).
  - `sort_by` (optional, string): Sort key (`avg_price_sqft`, `rental_yield`, `5yr_growth`). Default `avg_price_sqft`.

* **Example Request:**
```bash
curl -X GET "http://localhost:8000/api/v1/market/areas?zone=East"
```

### `GET /api/v1/market/historical`
Retrieves 10-year city-wide aggregated price and transaction trends from 2016 through 2026.

* **Query Parameters:**
  - `property_type` (optional, string): `Apartment`, `Villa`, `Land`. Default: all.

---

## 3. Locality / Area Deep Dives

### `GET /api/v1/areas/{id}`
Returns complete profile, infrastructure indicators, scores, and property distribution for a specific locality.

* **Path Parameters:**
  - `id` (string, required): e.g. `loc-whitefield`, `loc-indiranagar`.

* **Example Request:**
```bash
curl -X GET "http://localhost:8000/api/v1/areas/loc-whitefield"
```

### `GET /api/v1/areas/{id}/prices`
Returns the 10-year historical price series (2016–2026) for the specified locality, broken down by property type with verified vs. estimated indicators.

### `GET /api/v1/areas/{id}/forecast`
Invokes the **PyTorch LSTM Forecaster** to project 1-year (2027), 3-year (2029), and 5-year (2031) price trajectories with lower and upper confidence bounds.

---

## 4. Deep Learning Prediction Endpoints

### `POST /api/v1/predictions/property-price`
Estimates the market value of a property using the multi-input PyTorch model with Monte Carlo Dropout uncertainty estimation.

* **Request Body:**
```json
{
  "locality": "Whitefield",
  "property_type": "Apartment",
  "property_area": 1450.0,
  "bedrooms": 3,
  "bathrooms": 3,
  "property_age": 2,
  "floor": 6,
  "furnishing": "Semi-Furnished"
}
```

* **Response (200 OK):**
```json
{
  "estimated_price": 14210000.0,
  "estimated_price_sqft": 9800.0,
  "confidence_lower": 13357400.0,
  "confidence_upper": 15062600.0,
  "confidence_score": 0.92,
  "model_version": "PropertyPriceEstimator_v1.0",
  "uncertainty_range_pct": 12.0,
  "influencing_factors": [
    {"factor": "Locality Premium (Whitefield)", "importance": 0.38},
    {"factor": "Super Built-Up Area (1,450 sq.ft)", "importance": 0.31},
    {"factor": "Metro Proximity (< 1.2 km)", "importance": 0.16},
    {"factor": "Building Age (2 yrs)", "importance": 0.10},
    {"factor": "Floor Elevation (Floor 6)", "importance": 0.05}
  ]
}
```

* **Example Request:**
```bash
curl -X POST "http://localhost:8000/api/v1/predictions/property-price" \
     -H "Content-Type: application/json" \
     -d '{"locality": "Whitefield", "property_type": "Apartment", "property_area": 1450, "bedrooms": 3, "bathrooms": 3, "property_age": 2, "floor": 6, "furnishing": "Semi-Furnished"}'
```

### `POST /api/v1/predictions/rental-price`
Evaluates the estimated monthly rental income and gross rental yield for a property asset.

* **Request Body:**
```json
{
  "locality": "Bellandur",
  "property_type": "Apartment",
  "property_area": 1200.0,
  "bedrooms": 2,
  "bathrooms": 2,
  "property_age": 3,
  "furnishing": "Semi-Furnished"
}
```

* **Response (200 OK):**
```json
{
  "estimated_monthly_rent": 42000.0,
  "estimated_rent_sqft": 35.0,
  "confidence_lower": 38640.0,
  "confidence_upper": 45360.0,
  "estimated_rental_yield": 4.45,
  "model_version": "RentalPriceEstimator_v1.0"
}
```

### `POST /api/v1/predictions/price-forecast`
Runs the multivariate LSTM model directly on custom or localized historical sequences.

### `GET /api/v1/predictions/model-performance`
Returns empirical validation metrics (MAE, RMSE, $R^2$, MAPE, Accuracy) for all 5 registered PyTorch models, directly retrieved from `models/model_registry/registry.json`.

---

## 5. Investment Intelligence Endpoints

### `GET /api/v1/investments/rankings`
Ranks Bengaluru micro-markets according to analytical scoring weights based on chosen investment strategy.

* **Query Parameters:**
  - `strategy` (string): `capital_appreciation`, `rental_yield`, `affordable`, `balanced`. Default: `capital_appreciation`.
  - `limit` (integer): Number of top areas to return. Default: 10.

### `GET /api/v1/investments/risk`
Returns investment risk ratings, volatility indexes, and risk classification tiers generated by PyTorch Model 5.

### `GET /api/v1/investments/compare`
Side-by-side analytical comparison of 2 to 4 localities across 8 key dimensions (Price/Sq.ft, 5-Yr CAGR, Rental Yield, Metro Distance, Commercial Hub Score, Infrastructure Index, Risk Score, Price-to-Rent Ratio).

* **Query Parameters:**
  - `ids` (string, comma-separated): e.g. `loc-whitefield,loc-indiranagar,loc-electronic-city`.

---

## 6. Infrastructure & Data Provenance

### `GET /api/v1/infrastructure/all`
Returns all 18 major Bengaluru infrastructure mega-projects (Metro Phase 2A/2B/3, Peripheral Ring Road, Satellite Town Ring Road, Suburban Rail, Airport Express, etc.) with completion dates, budget in crores, and influenced localities.

### `GET /api/v1/infrastructure/impact`
Calculates projected property price uplift (capital appreciation boost) driven by upcoming infrastructure completions within 3 km and 5 km radius.

### `GET /api/v1/data/sources`
Enumerates official data provenance sources (Karnataka Stamps & Registration, RERA, BBMP, Namma Metro BMRCL, NHAI) and disclosure on synthetic calibration partitions.

### `GET /api/v1/data/status`
Returns database record counts, last updated timestamps, and validation partition statistics.

### `GET /api/v1/reports/export`
Generates a consolidated analytical report in JSON format for investor diligence.
