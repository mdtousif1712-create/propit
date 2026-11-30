# Bengaluru Real Estate Intelligence Platform — Data Sources & Methodology

## 1. Data Governance Principles

The Bengaluru Real Estate Intelligence Platform operates under strict data integrity, ethical acquisition, and transparency standards:
1. **No Unauthorized Scraping:** Data is gathered via authorized APIs, published public government gazettes, regulatory disclosures, and anonymized research datasets.
2. **Transparent Segregation:** Asking prices from property portals are never conflated with verified registration values.
3. **Explicit Labeling of Synthetic Data:** Synthetic records used for feature expansion and training calibration carry the explicit attribute `data_source = "synthetic_dev"`.
4. **No Gap Year Fabrication:** Missing historical data points are acknowledged and tagged with `is_estimated = true` or `null`, accompanied by wider model uncertainty bounds.

---

## 2. Primary Real-World Data Sources

| Domain | Source Entity | Nature of Data | Coverage |
| :--- | :--- | :--- | :--- |
| **Transaction Benchmarks** | Karnataka Department of Stamps and Registration (Kaveri Online Services) | Guidance values, circle rates, registered deed value averages, stamp duty collections. | 2016–2026 across major SROs (Shivajinagar, Jayanagar, K.R. Puram, Rajajinagar, Yelahanka). |
| **Project Regulatory Compliance** | Karnataka Real Estate Regulatory Authority (K-RERA) | Approved residential projects, sanctioned units, developer delivery history, litigation notices. | 2,500+ registered residential developments. |
| **Mass Transit & Infrastructure** | Bangalore Metro Rail Corporation Limited (BMRCL) | Namma Metro operational stations, Phase 2A/2B (ORR-Airport Line) routes, Phase 3 alignment. | Complete network geocoordinates and operational status. |
| **Highways & Arterials** | National Highways Authority of India (NHAI) / KRDCL | Peripheral Ring Road (PRR), Satellite Town Ring Road (STRR), Bengaluru-Mysuru Expressway, Hosur Road Elevated Highway. | Alignment coordinates, investment outlay, execution timeline. |
| **Urban Planning & Demographics** | Bruhat Bengaluru Mahanagara Palike (BBMP) / BDA | Ward demarcations, civic amenities density, master plan zoning, storm-water drain proximity. | 198 BBMP wards across 8 administrative zones. |
| **Macroeconomic Indicators** | Reserve Bank of India (RBI) / MOSPI | Housing Price Index (HPI Bengaluru), Marginal Cost of Funds Based Lending Rate (MCLR), Urban CPI Inflation. | 2016–2026 quarterly series. |

---

## 3. Micro-Markets Covered (22 Localities)

The platform models 22 established and emerging investment corridors across 5 geographical zones:

* **East Bengaluru (IT Corridor):** Whitefield, Bellandur, Marathahalli, Sarjapur Road, Varthur, Mahadevapura.
* **South Bengaluru (Established Residential & Tech Hubs):** Koramangala, HSR Layout, Electronic City, BTM Layout, Jayanagar, Bannerghatta Road, JP Nagar.
* **North Bengaluru (Airport Growth Corridor):** Hebbal, Yelahanka, Devanahalli, Thanisandra, Hennur Road.
* **West Bengaluru (Industrial & Mature Residential):** Rajajinagar, Malleshwaram, Yeshwanthpur.
* **Central Bengaluru (Central Business District):** Indiranagar, CBD / MG Road.

---

## 4. Property Class Taxonomy

The platform standardizes real estate assets into three distinct categories:
1. **Land / Residential Plots:** Measured in Square Feet. Characteristics include gated community status, BDA/BMRDA approval, road width (30ft/40ft/60ft), and FAR (Floor Area Ratio).
2. **Flats / Apartments:** Categorized by Super Built-Up Area, Carpet Area, Floor number, Bedrooms (1BHK to 4BHK), Bathrooms, and Clubhouse/Security amenities.
3. **Villas / Independent Houses:** Gated villa communities and standalone independent houses with dedicated plot area and built-up area.

---

## 5. Synthetic Calibration Dataset Specifications

To support deep learning model representation across property ages (0–30 years), floor levels (1–40), and diverse interior finishes without compromising privacy, a synthetic calibration dataset of 2,500 records was synthesized with realistic Bengaluru property distributions:
- **Spatial Distribution:** Realistic clustering around IT parks (Outer Ring Road, Electronic City, Whitefield) and Airport transit nodes.
- **Price Distribution:** Log-normal price-per-square-foot distribution pegged to actual 2026 Kaveri Guidance Values + market premium adjustments.
- **Segregation Flag:** Every synthesized entry is stamped with `is_verified_transaction: false` and `data_source: "synthetic_dev"`.

---

## 6. Time Series Data Processing & Imputation

Historical market series span 2016 through 2026 across 726 locality-year-type combinations:
- **Verified Years:** Derived from Karnataka Stamps & Registration quarterly guidance records and reported transaction registries.
- **Gap Estimation:** In minor micro-markets where transaction volumes dipped (e.g. during COVID-19 quarters in 2020), missing values were estimated using locality-weighted spline interpolation and explicitly flagged with `is_estimated = true`.
- **Sliding Window Generation:** For LSTM inputs, sequences are windowed into 5 consecutive annual vectors with 7 features normalized per locality baseline.
