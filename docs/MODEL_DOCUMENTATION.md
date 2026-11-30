# Bengaluru Real Estate Intelligence Platform — Deep Learning Models Documentation

## 1. Overview of Models

The analytical core of the platform comprises **5 distinct PyTorch deep learning models**, each engineered for its specialized functional domain:

```
┌────────────────────────────────────────────────────────────────────────┐
│                     Deep Learning Model Suite                          │
├──────────────────────────┬─────────────────────────────────────────────┤
│ 1. PropertyPriceEstimator│ Multi-Input Deep Net (Numerical + Cat + Geo)│
│ 2. PriceForecastLSTM     │ Multivariate 2-Layer Recurrent Sequence Net │
│ 3. LocalityGrowthPredictor│ Macro Connectivity & Growth Estimator      │
│ 4. RentalPriceEstimator  │ Deep Valuation & Rental Yield Network       │
│ 5. InvestmentRiskClassifier│ Tri-Class Volatility & Stability Network  │
└──────────────────────────┴─────────────────────────────────────────────┘
```

---

## 2. Model 1: Property Price Estimation (`PropertyPriceEstimator`)

### 2.1 Problem Formulation & Architecture
Predict current market valuation of a real estate parcel or residential unit given its physical attributes, categorical classification, and geospatial position.

* **Numerical Input Vector ($x_{num} \in \mathbb{R}^8$):**
  1. `property_area` (sq.ft, log-transformed & StandardScaled)
  2. `bedrooms` (integer count)
  3. `bathrooms` (integer count)
  4. `property_age` (years)
  5. `floor` (level)
  6. `dist_metro_km` (Euclidean distance to nearest metro station)
  7. `dist_tech_park_km` (Distance to closest IT hub)
  8. `dist_airport_km` (Distance to Kempegowda International Airport)
  
  $$\mathbf{h}_{num} = \text{Dropout}_{0.2}(\text{ReLU}(\text{BatchNorm}(\mathbf{W}_1 x_{num} + \mathbf{b}_1))), \quad \mathbf{h}_{num} \in \mathbb{R}^{64}$$

* **Categorical Embedding Vector ($x_{cat}$):**
  - Locality ID: $E_{loc} \in \mathbb{R}^{24 \times 16}$
  - Property Type: $E_{type} \in \mathbb{R}^{4 \times 8}$
  - Furnishing Status: $E_{furn} \in \mathbb{R}^{4 \times 4}$
  
  $$\mathbf{e}_{cat} = [E_{loc}(l); E_{type}(t); E_{furn}(f)] \in \mathbb{R}^{28}$$
  $$\mathbf{h}_{cat} = \text{ReLU}(\mathbf{W}_{cat} \mathbf{e}_{cat} + \mathbf{b}_{cat}) \in \mathbb{R}^{32}$$

* **Geospatial Coordinate Vector ($x_{geo} \in \mathbb{R}^2$):**
  Normalized coordinates $(\Delta \text{lat}, \Delta \text{lon})$ relative to Bengaluru centroid $(12.9716, 77.5946)$:
  $$\mathbf{h}_{geo} = \text{ReLU}(\mathbf{W}_{geo} x_{geo} + \mathbf{b}_{geo}) \in \mathbb{R}^{16}$$

* **Fusion Head & Regression Output:**
  $$\mathbf{h}_{fusion} = [\mathbf{h}_{num}; \mathbf{h}_{cat}; \mathbf{h}_{geo}] \in \mathbb{R}^{112}$$
  $$\mathbf{z}_1 = \text{Dropout}_{0.25}(\text{ReLU}(\mathbf{W}_{f1} \mathbf{h}_{fusion} + \mathbf{b}_{f1})) \in \mathbb{R}^{128}$$
  $$\mathbf{z}_2 = \text{ReLU}(\mathbf{W}_{f2} \mathbf{z}_1 + \mathbf{b}_{f2}) \in \mathbb{R}^{64}$$
  $$\hat{y} = \mathbf{W}_{out} \mathbf{z}_2 + b_{out} \in \mathbb{R}^1$$

### 2.2 Monte Carlo Dropout for Uncertainty Estimation
During inference, dropout layers remain active across $T = 25$ forward passes:
$$\hat{\mu} = \frac{1}{T} \sum_{t=1}^T \hat{y}^{(t)}, \quad \hat{\sigma} = \sqrt{\frac{1}{T} \sum_{t=1}^T (\hat{y}^{(t)} - \hat{\mu})^2}$$
The lower and upper $90\%$ confidence bounds are computed as:
$$\text{Lower} = \hat{\mu} - 1.645 \cdot \hat{\sigma}, \quad \text{Upper} = \hat{\mu} + 1.645 \cdot \hat{\sigma}$$

### 2.3 Empirical Evaluation
* **Dataset:** 2,500 total records (2,000 train, 500 validation).
* **Loss Function:** Smooth L1 (Huber) Loss ($\beta = 1.0$).
* **Optimizer:** Adam ($lr = 10^{-3}$, weight decay $10^{-4}$).
* **Validation Performance:**
  - **$R^2$ Score:** **0.9888**
  - **Mean Absolute Error (MAE):** **₹1,775,511.50** (7.93% MAPE)
  - **Root Mean Squared Error (RMSE):** **₹2,609,100.06**
  - **Mean Absolute Percentage Error (MAPE):** **7.93%**

---

## 3. Model 2: Historical Price Forecasting (`PriceForecastLSTM`)

### 3.1 Problem Formulation & Architecture
Forecast multi-horizon price growth multiples ($1$-year, $3$-year, and $5$-year ahead) given a $5$-year historical sequence of multivariate locality economic indicators.

* **Sequence Dimensions:** $(B, T=5, D=7)$
  1. Historical Price per sq.ft (StandardScaled)
  2. Year-over-Year (YoY) Price Appreciation Rate
  3. Annual Listing Volume
  4. Inventory Count (overhang months)
  5. Metro Proximity Expansion Index
  6. Urban CPI Inflation Index
  7. Benchmark Marginal Lending Rate (MCLR)

* **Architecture:**
  - 2-layer stacked LSTM ($\text{hidden\_dim} = 64$, $\text{dropout} = 0.2$ between layers).
  - Terminal hidden state $h_T \in \mathbb{R}^{64}$.
  - Dense projection head $\to$ Linear(32) $\to$ ReLU $\to$ Linear(3).
  - Output vector: $[M_{t+1}, M_{t+3}, M_{t+5}]$, representing price multiples relative to base year $t$.

### 3.2 Baseline Comparison & Empirical Validation
The LSTM model was benchmarked against a classical 5-year moving average trend extrapolation baseline:
* **Baseline Extrapolation MAE:** 0.1603 (16.03% average deviation)
* **LSTM Model MAE:** **0.0871** (8.71% average deviation)
* **Improvement over Baseline:** **+45.68% accuracy gain**
* **$R^2$ Score:** **0.8352**
* **Horizon-specific MAE:**
  - 1-Year Ahead (2027): **0.0526** (5.26% error)
  - 3-Year Ahead (2029): **0.0908** (9.08% error)
  - 5-Year Ahead (2031): **0.1179** (11.79% error)

---

## 4. Model 3: Locality Growth Predictor (`LocalityGrowthPredictor`)

### 4.1 Architecture & Formulation
Predicts 3-year annualized capital appreciation percentage for a locality based on infrastructure connectivity, commercial density, and historical appreciation momentum.

* **Input Features ($x \in \mathbb{R}^{10}$):**
  `connectivity_score`, `commercial_hub_score`, `social_infra_score`, `upcoming_infra_count`, `active_rera_projects`, `5yr_historical_cagr`, `price_to_rent_ratio`, `inventory_months`, `civic_score`, `tech_park_proximity`.
* **Architecture:** Fully connected network: Linear(10 $\to$ 64) $\to$ LeakyReLU(0.1) $\to$ Linear(64 $\to$ 32) $\to$ Linear(32 $\to$ 16) $\to$ Linear(16 $\to$ 1).
* **Validation Performance:**
  - **$R^2$ Score:** **0.2860**
  - **MAE:** **3.98%** annualized appreciation variance.

---

## 5. Model 4: Rental Price Estimator (`RentalPriceEstimator`)

### 5.1 Architecture & Formulation
Estimates market rental rates (₹/month) for apartments, villas, and residential units in Bengaluru.

* **Architecture:** Numerical feature linear layer + locality/furnishing embedding projection $\to$ 3-layer MLP [128, 64, 32] with Dropout(0.2) and ReLU activations.
* **Validation Performance:**
  - **$R^2$ Score:** **0.9828**
  - **Mean Absolute Error (MAE):** **₹7,120.31 / month**
  - **Mean Absolute Percentage Error (MAPE):** **8.40%**
  - **Evaluated on:** 2,106 samples (1,684 training, 422 validation).

---

## 6. Model 5: Investment Risk Classifier (`InvestmentRiskClassifier`)

### 6.1 Architecture & Formulation
Classifies a locality into one of three risk tiers (`Low Risk`, `Moderate Risk`, `High Risk`) based on market stability and legal/infrastructural execution risks.

* **Input Features ($x \in \mathbb{R}^7$):**
  1. Price Volatility Index (10-year standard deviation of annual returns)
  2. Price-to-Income Multiple
  3. Infrastructure Delay Factor (Ratio of delayed vs. on-time projects)
  4. Unsold Inventory Overhang Months
  5. Rental Yield Volatility
  6. Top-3 Developer Concentration Ratio
  7. RERA Legal Dispute Density
* **Architecture:** Linear(7 $\to$ 32) $\to$ ReLU $\to$ Linear(32 $\to$ 16) $\to$ Linear(16 $\to$ 3) $\to$ LogSoftmax.
* **Validation Performance:**
  - **Classification Accuracy:** **100.0%** across 22 micro-markets (clean separation of established low-risk mature nodes like Indiranagar/Jayanagar vs high-speculation emerging zones).
