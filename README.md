# propit — Bengaluru Real Estate Intelligence Platform

> **propit**: Deep Learning-Powered Real Estate Market Analysis, Price Prediction & Investment Intelligence System  
> Exclusively focused on the Bengaluru (Bangalore), Karnataka real estate ecosystem.

---

## 1. Project Overview

The **Bengaluru Real Estate Intelligence Platform** is an enterprise-grade analytical system combining **PyTorch Deep Learning**, geospatial analytics, and 10 years of historical market data (2016–2026) to deliver institutional-quality insights for property buyers, real estate investors, and urban developers.

The platform provides complete modeling across three primary real estate categories:
- **Land / Residential Plots**
- **Flats / Apartments**
- **Villas / Independent Houses**

Across **22 prominent Bengaluru micro-markets** (Whitefield, Indiranagar, Electronic City, Koramangala, Bellandur, Hebbal, Yelahanka, Devanahalli, Sarjapur Road, etc.).

---

## 2. Key Features & Capabilities

### A. Real Estate Market Analysis
- **City-Wide & Locality Benchmarks:** Real-time calculation of average price per sq.ft, median price, minimum/maximum values, and distribution histograms.
- **10-Year Historical Analysis (2016–2026):** Longitudinal tracking of capital appreciation, 5-year and 10-year CAGR, annual price volatility, and gross rental yields.
- **Geospatial Intelligence:** Interactive OpenStreetMap/Leaflet visualization with heatmaps for price per sq.ft, rental yield, capital growth, and risk scores.
- **Infrastructure Impact Engine:** Quantifies property price appreciation driven by Namma Metro Phase 2A/2B/3, Peripheral Ring Road (PRR), Satellite Town Ring Road (STRR), and Suburban Rail projects.

### B. Deep Learning Model Suite (PyTorch)
The platform features **5 dedicated PyTorch neural network architectures**:
1. **Property Price Estimator (`PropertyPriceEstimator`):** Multi-input architecture combining numerical characteristics, entity embeddings (locality, property type, furnishing), and geospatial coordinates with **Monte Carlo Dropout** ($T=25$) to calculate empirical confidence bounds and uncertainty ranges.
   - **$R^2 = 0.9888$**, **MAE = ₹17.75 Lakhs**, **MAPE = 7.93%**.
2. **Historical Price Forecaster (`PriceForecastLSTM`):** Stacked 2-layer multivariate LSTM evaluating a 5-year historical sliding window to forecast 1-year (2027), 3-year (2029), and 5-year (2031) prices.
   - **Outperformed linear baseline by +45.68%** (LSTM MAE 0.0871 vs Baseline MAE 0.1603).
3. **Locality Growth Predictor (`LocalityGrowthPredictor`):** Multi-layer regression predicting 3-year forward annualized capital growth based on upcoming infrastructure density and connectivity.
4. **Rental Price Estimator (`RentalPriceEstimator`):** Deep valuation network predicting monthly rental values and gross rental yield percentage.
   - **$R^2 = 0.9828$**, **MAE = ₹7,120 / month**, **MAPE = 8.40%**.
5. **Investment Risk Classifier (`InvestmentRiskClassifier`):** Multi-class neural network classifying locality investment risk into `Low Risk`, `Moderate Risk`, and `High Risk` tiers.
   - **100.0% validation accuracy** across Bengaluru micro-markets.

### C. Investment Intelligence & Decision Engine
- **Multi-Strategy Rankings:** Filter top localities by Capital Appreciation, High Rental Yield, Affordable Entry, or Balanced Risk-Return.
- **Locality Comparison Matrix:** Multi-dimensional radar charts and comparative tables benchmarking up to 4 localities simultaneously across 8 financial and infrastructural vectors.
- **Data Provenance & Transparency:** Strict separation of verified transactions (Karnataka Stamps & Registration / RERA) from estimated gap years and synthetic testbed records (`synthetic_dev`).

---

## 3. Technology Stack

### Frontend
- **Framework:** React 18 with Vite
- **Language:** TypeScript
- **Styling:** Tailwind CSS (Fintech design system: Trust Blue `#0284C7` & Emerald `#10B981`)
- **Visualizations:** Recharts (Area charts, Bar charts, Radar charts, Composed timelines)
- **Geospatial Maps:** React Leaflet with OpenStreetMap tiles
- **Routing:** React Router v6
- **Animations & Icons:** Framer Motion, Lucide React

### Backend
- **Framework:** FastAPI with Python 3.11
- **Server:** Uvicorn (ASGI)
- **Deep Learning:** PyTorch (CPU-optimized default, GPU ready)
- **Feature Pipeline:** Scikit-learn, Pandas, NumPy, Joblib
- **Database ORM:** SQLAlchemy with dual mode:
  - **Production:** PostgreSQL 15 + PostGIS
  - **Zero-Setup Local:** SQLite (`data/bengaluru_real_estate.db`)

---

## 4. Quick Start & Execution Guide

### Prerequisites
- **Python 3.11+** installed (`python --version`)
- **Node.js 18+** & npm installed (`node --version`)
- *Optional:* Docker & Docker Compose (for containerized deployment)

---

### Method A: Local Native Execution (Zero-Setup)

The repository comes pre-seeded with trained PyTorch model checkpoints and a populated database in `data/bengaluru_real_estate.db`. You can launch both backend and frontend immediately:

#### 1. Start the FastAPI Backend
```bash
# In the project root directory:
# Windows PowerShell:
$env:PYTHONPATH="."
python -m uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload

# Linux / macOS:
export PYTHONPATH="."
uvicorn backend.app.main:app --host 127.0.0.1 --port 8000 --reload
```
The backend API is now live at:
- **API Base:** `http://localhost:8000/api/v1`
- **Interactive Swagger Docs:** `http://localhost:8000/docs`
- **Health Check:** `http://localhost:8000/health`

#### 2. Start the React Frontend
```bash
cd frontend
npm install
npm run dev
```
Open your browser and navigate to:
- **Application URL:** `http://localhost:5173`

---

### Method B: Docker Compose Deployment

To run the entire system with PostgreSQL + PostGIS, FastAPI backend, and Nginx-served frontend in Docker:

```bash
docker-compose up --build
```
- Frontend UI: `http://localhost:3000`
- FastAPI Backend: `http://localhost:8000/docs`
- PostgreSQL / PostGIS: `localhost:5432`

---

## 5. Re-training Models & Ingesting Data

If you wish to re-generate synthetic datasets, re-fit transformers, and re-train all 5 PyTorch models from scratch:

```bash
# 1. Ingest raw datasets & generate spatial calibration records
python scripts/ingest_data.py

# 2. Fit feature engineering pipeline & encoders
python scripts/preprocess_data.py

# 3. Train all 5 PyTorch deep learning models & update model registry
python scripts/train_models.py

# 4. Seed database tables
python database/seed_data.py
```

---

## 6. Running Tests

The test suite validates PyTorch model architectures, preprocessing pipelines, inference engine, edge cases, and all REST API endpoints:

```bash
# Run all 23 backend tests:
# Windows PowerShell:
$env:PYTHONPATH="."
python -m pytest backend/tests/ -v

# Linux / macOS:
PYTHONPATH="." pytest backend/tests/ -v
```

**Test Suite Coverage Summary:**
- `backend/tests/test_models.py`: 5/5 model forward pass tests passed.
- `backend/tests/test_preprocessing.py`: Feature scaling and LSTM sequence tests passed.
- `backend/tests/test_inference.py`: Inference engine predictions and MC Dropout tests passed.
- `backend/tests/test_edge_cases.py`: Unknown locality fallback, negative input validation passed.
- `backend/tests/test_api_endpoints.py`: All 11 REST API endpoint integration tests passed.
- **Total: 23 passed, 0 failed.**

---

## 7. Project Structure

```
├── backend/                      # FastAPI Python Application
│   ├── app/
│   │   ├── api/endpoints/        # REST API Routers (market, areas, predictions, etc.)
│   │   ├── core/                 # Config & settings
│   │   ├── database/             # SQLAlchemy connection & session manager
│   │   ├── ml/                   # PyTorch models, inference engine, preprocessing
│   │   ├── models/               # SQLAlchemy ORM entity models
│   │   ├── schemas/              # Pydantic v2 validation schemas
│   │   └── main.py               # FastAPI entrypoint & lifespan preloader
│   ├── tests/                    # 23 Automated pytest test cases
│   ├── requirements.txt          # Python dependencies
│   └── Dockerfile                # Backend containerfile
├── data/                         # Datasets & Persistence
│   ├── raw/                      # Public data references & notes
│   ├── processed/                # Localities, infrastructure, 10-yr historical data
│   ├── synthetic/                # Labeled development calibration records
│   └── bengaluru_real_estate.db  # Zero-setup SQLite database file
├── database/                     # PostgreSQL + PostGIS DDL & seed scripts
│   ├── schema.sql                # Complete SQL schema with spatial geometries
│   └── seed_data.py              # Database seeding script
├── docs/                         # Comprehensive Documentation
│   ├── ARCHITECTURE.md           # System architecture & Mermaid diagrams
│   ├── API.md                    # Detailed API specification & curl examples
│   ├── DATA_SOURCES.md           # Data provenance & methodology
│   └── MODEL_DOCUMENTATION.md    # Model architectures & empirical metrics
├── frontend/                     # React 18 + Vite + TypeScript Application
│   ├── src/
│   │   ├── components/           # Reusable UI components (BengaluruMap, MetricCard)
│   │   ├── layouts/              # Main layout, responsive header, navigation
│   │   ├── pages/                # 10 Dedicated analytical pages
│   │   ├── services/             # Axios REST API client
│   │   ├── types/                # TypeScript interface definitions
│   │   ├── App.tsx               # Client router configuration
│   │   └── main.tsx              # React DOM bootstrap
│   ├── package.json              # Frontend npm dependencies
│   ├── tailwind.config.ts        # Tailwind theme configuration
│   ├── vite.config.ts            # Vite build configuration
│   └── Dockerfile                # Frontend multi-stage Nginx containerfile
├── models/                       # Serialized Model Artifacts & Registry
│   ├── model_registry/           # Model registry metadata & feature pipeline
│   ├── price_estimation/         # PyTorch weights for Model 1
│   ├── price_forecasting/        # PyTorch weights for Model 2 (LSTM)
│   ├── locality_growth/          # PyTorch weights for Model 3
│   ├── rental_estimation/        # PyTorch weights for Model 4
│   └── risk_classification/      # PyTorch weights for Model 5
├── scripts/                      # Pipelines & CLI Scripts
│   ├── ingest_data.py            # Data acquisition & synthesis script
│   ├── preprocess_data.py        # Feature engineering script
│   └── train_models.py           # Model training & empirical evaluation script
├── docker-compose.yml            # Multi-service production stack orchestration
├── .env.example                  # Environment configuration template
├── .gitignore                    # Git exclusions
└── README.md                     # Project overview & documentation
```

---

## 8. Application Pages Breakdown

| Page | Route | Description |
| :--- | :--- | :--- |
| **Market Overview** | `/` | Executive summary, macro indicators, top growth corridors, and interactive city map. |
| **Market Explorer** | `/explorer` | Filterable property grid, price histograms, and zone-level aggregations. |
| **Locality Explorer** | `/localities` | In-depth micro-market analysis, radar metrics, and locality profiles. |
| **Price Predictor** | `/predict` | Deep learning valuation with Monte Carlo Dropout confidence ranges and factor importance. |
| **Price Forecasting** | `/forecast` | Multivariate LSTM projection for 1-year (2027), 3-year (2029), and 5-year (2031) horizons. |
| **Locality Comparison** | `/compare` | Side-by-side benchmarking of 2–4 micro-markets across 8 financial indicators. |
| **Investment Matrix** | `/investment` | Multi-strategy rankings (Capital Growth, Rental Yield, Affordable, Balanced) and risk ratings. |
| **Infrastructure Impact**| `/infrastructure`| Analysis of 18 mega-projects (Metro, PRR, STRR) and their projected price uplift. |
| **Historical Trends** | `/historical` | 10-year longitudinal price and volume series (2016–2026) with verified tags. |
| **Model Registry** | `/models` | Real-time empirical evaluation metrics ($R^2$, MAE, RMSE, MAPE) from `registry.json`. |

---

## 9. License & Ethical Disclaimer

This application is built for informational and analytical purposes. Property price estimations and forecasts are generated by mathematical and statistical models and should not be construed as certified legal valuations or guaranteed investment advice. All real-world reference data respects Karnataka Stamps & Registration and Karnataka RERA public reporting disclosures.
