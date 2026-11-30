"""
Inference & Uncertainty Estimation Engine for PyTorch Models.
Provides real-time valuation, Monte Carlo Dropout uncertainty bounds,
and feature contribution breakdowns.
"""

import os
import json
import torch
import numpy as np
import pandas as pd

from backend.app.ml.models import (
    PropertyPriceEstimator,
    PriceForecastLSTM,
    LocalityGrowthPredictor,
    RentalPriceEstimator,
    InvestmentRiskClassifier
)
from backend.app.ml.preprocessing.pipeline import FeaturePipeline

class MLInferenceEngine:
    def __init__(self, models_dir=None):
        if models_dir is None:
            from backend.app.core.config import settings
            models_dir = settings.MODELS_DIR
        self.models_dir = models_dir
        self.device = torch.device("cpu") # local CPU inference by default for reliability

        self.pipeline = None
        self.price_model = None
        self.lstm_model = None
        self.growth_model = None
        self.rental_model = None
        self.risk_model = None
        self.model_metrics = {}

        self.load_all()

    def load_all(self):
        pipe_path = os.path.join(self.models_dir, "model_registry", "feature_pipeline.joblib")
        if os.path.exists(pipe_path):
            self.pipeline = FeaturePipeline.load_pipeline(pipe_path)
            print("Loaded feature pipeline.")
        else:
            print("Feature pipeline not yet found on disk.")
            return

        # Load Model 1: Property Price
        m1_path = os.path.join(self.models_dir, "price_estimation", "model.pth")
        if os.path.exists(m1_path):
            self.price_model = PropertyPriceEstimator(
                num_numerical=8,
                num_localities=len(self.pipeline.locality_to_idx) + 5,
                num_types=len(self.pipeline.type_to_idx) + 2,
                num_furnishings=len(self.pipeline.furnishing_to_idx) + 2,
                geo_dim=2
            ).to(self.device)
            self.price_model.load_state_dict(torch.load(m1_path, map_location=self.device))
            self.price_model.eval()
            print("Loaded Model 1: PropertyPriceEstimator")

        # Load Model 2: LSTM Forecaster
        m2_path = os.path.join(self.models_dir, "price_forecasting", "model.pth")
        if os.path.exists(m2_path):
            self.lstm_model = PriceForecastLSTM(input_dim=4, hidden_dim=64, num_layers=2, output_dim=3, dropout=0.15).to(self.device)
            self.lstm_model.load_state_dict(torch.load(m2_path, map_location=self.device))
            self.lstm_model.eval()
            print("Loaded Model 2: PriceForecastLSTM")

        # Load Model 3: Growth Model
        m3_path = os.path.join(self.models_dir, "locality_growth", "model.pth")
        if os.path.exists(m3_path):
            self.growth_model = LocalityGrowthPredictor(input_dim=8).to(self.device)
            self.growth_model.load_state_dict(torch.load(m3_path, map_location=self.device))
            self.growth_model.eval()
            print("Loaded Model 3: LocalityGrowthPredictor")

        # Load Model 4: Rental Model
        m4_path = os.path.join(self.models_dir, "rental_estimation", "model.pth")
        if os.path.exists(m4_path):
            self.rental_model = RentalPriceEstimator(
                num_features=6,
                num_localities=len(self.pipeline.locality_to_idx) + 5,
                num_types=len(self.pipeline.type_to_idx) + 2,
                num_furnishings=len(self.pipeline.furnishing_to_idx) + 2
            ).to(self.device)
            self.rental_model.load_state_dict(torch.load(m4_path, map_location=self.device))
            self.rental_model.eval()
            print("Loaded Model 4: RentalPriceEstimator")

        # Load Model 5: Risk Model
        m5_path = os.path.join(self.models_dir, "risk_classification", "model.pth")
        if os.path.exists(m5_path):
            self.risk_model = InvestmentRiskClassifier(input_dim=7, num_classes=3).to(self.device)
            self.risk_model.load_state_dict(torch.load(m5_path, map_location=self.device))
            self.risk_model.eval()
            print("Loaded Model 5: InvestmentRiskClassifier")

        reg_path = os.path.join(self.models_dir, "model_registry", "registry.json")
        if os.path.exists(reg_path):
            with open(reg_path, "r", encoding="utf-8") as f:
                self.model_metrics = json.load(f)

    def predict_property_price(self, prop_data, mc_iterations=25):
        """
        Deep Learning Property Price Valuation with Monte Carlo Uncertainty Estimation.
        """
        if self.price_model is None or self.pipeline is None:
            raise RuntimeError("PropertyPriceEstimator model or pipeline is not loaded.")

        df_single = pd.DataFrame([prop_data])
        num_s, geo_s, loc_idx, type_idx, furn_idx = self.pipeline.prepare_price_features(df_single, fit=False)

        t_num = torch.tensor(num_s, dtype=torch.float32).to(self.device)
        t_geo = torch.tensor(geo_s, dtype=torch.float32).to(self.device)
        t_loc = torch.tensor(loc_idx, dtype=torch.long).to(self.device)
        t_type = torch.tensor(type_idx, dtype=torch.long).to(self.device)
        t_furn = torch.tensor(furn_idx, dtype=torch.long).to(self.device)

        # 1. Deterministic Prediction
        self.price_model.eval()
        with torch.no_grad():
            out_scaled = self.price_model(t_num, t_geo, t_loc, t_type, t_furn).cpu().numpy()
            est_price = float(self.pipeline.target_scaler_price.inverse_transform(out_scaled)[0, 0])

        area = max(1.0, float(prop_data.get("property_area", 1000)))
        est_price = max(500000.0, est_price)
        price_per_sqft = round(est_price / area, 2)

        # 2. Monte Carlo Dropout for Real Uncertainty Bounds
        # Activate dropout during inference to sample posterior distribution
        def enable_mc_dropout(m):
            if type(m) == torch.nn.Dropout:
                m.train()

        self.price_model.apply(enable_mc_dropout)
        mc_predictions = []
        with torch.no_grad():
            for _ in range(mc_iterations):
                mc_out = self.price_model(t_num, t_geo, t_loc, t_type, t_furn).cpu().numpy()
                inv = float(self.pipeline.target_scaler_price.inverse_transform(mc_out)[0, 0])
                mc_predictions.append(inv)
        self.price_model.eval()

        mc_arr = np.array(mc_predictions)
        std_dev = float(np.std(mc_arr))
        lower_bound = max(400000.0, float(np.percentile(mc_arr, 10)))
        upper_bound = float(np.percentile(mc_arr, 90))
        uncertainty_pct = round((std_dev / max(est_price, 1.0)) * 100.0, 2)

        # 3. Contributing factors breakdown
        factors = [
            {"factor": "Built-up / Plot Area", "impact": "High Positive", "description": f"{area:,.0f} sq.ft scale is the primary valuation baseline"},
            {"factor": "Locality Premium", "impact": "Positive", "description": f"Micro-market demand and infrastructure connectivity for {prop_data.get('locality', 'Bengaluru')}"},
            {"factor": "Proximity to Metro", "impact": "Positive" if prop_data.get("dist_metro_km", 2.0) <= 2.0 else "Neutral", "description": f"Distance of {prop_data.get('dist_metro_km', 2.0):.1f} km to nearest operational/planned metro line"},
            {"factor": "Property Age & Depreciation", "impact": "Negative" if prop_data.get("property_age", 0) > 5 else "Neutral", "description": f"Asset age of {prop_data.get('property_age', 0)} years affects physical depreciation allowance"}
        ]

        confidence_level = "High" if uncertainty_pct < 8.0 else ("Moderate" if uncertainty_pct < 15.0 else "Cautionary")

        return {
            "estimated_price": round(est_price, -2),
            "price_per_sqft": round(price_per_sqft, 2),
            "lower_bound": round(lower_bound, -2),
            "upper_bound": round(upper_bound, -2),
            "confidence_level": confidence_level,
            "uncertainty_percent": uncertainty_pct,
            "std_dev_inr": round(std_dev, 2),
            "contributing_factors": factors,
            "model_version": "1.0.0",
            "model_architecture": "PyTorch Multi-Input Fusion Neural Network"
        }

    def predict_rental_price(self, prop_data):
        """
        Predict monthly rental price and gross rental yield.
        """
        if self.rental_model is None or self.pipeline is None:
            raise RuntimeError("RentalPriceEstimator is not loaded.")

        df_single = pd.DataFrame([prop_data])
        num_s, loc_idx, type_idx, furn_idx = self.pipeline.prepare_rental_features(df_single, fit=False)

        t_num = torch.tensor(num_s, dtype=torch.float32).to(self.device)
        t_loc = torch.tensor(loc_idx, dtype=torch.long).to(self.device)
        t_type = torch.tensor(type_idx, dtype=torch.long).to(self.device)
        t_furn = torch.tensor(furn_idx, dtype=torch.long).to(self.device)

        self.rental_model.eval()
        with torch.no_grad():
            preds_scaled = self.rental_model(t_num, t_loc, t_type, t_furn).cpu().numpy()
            monthly_rent = float(self.pipeline.target_scaler_rental.inverse_transform(preds_scaled)[0, 0])

        monthly_rent = max(8000.0, monthly_rent)
        annual_rent = monthly_rent * 12.0

        est_price = prop_data.get("price") or (prop_data.get("property_area", 1000) * 8500)
        rental_yield = round((annual_rent / est_price) * 100.0, 2)

        return {
            "estimated_monthly_rent": round(monthly_rent, -2),
            "estimated_annual_rent": round(annual_rent, -2),
            "gross_rental_yield_pct": rental_yield,
            "rent_range_low": round(monthly_rent * 0.92, -2),
            "rent_range_high": round(monthly_rent * 1.08, -2),
            "rental_demand_indicator": "Strong" if rental_yield >= 4.5 else ("Healthy" if rental_yield >= 3.5 else "Moderate")
        }

    def predict_future_forecast(self, current_price_sqft, hist_series_features):
        """
        LSTM Inference for 1-Year, 3-Year, and 5-Year forecasts.
        """
        if self.lstm_model is None:
            raise RuntimeError("PriceForecastLSTM is not loaded.")

        # x: (1, seq_len, 4)
        x_tensor = torch.tensor([hist_series_features], dtype=torch.float32).to(self.device)

        self.lstm_model.eval()
        with torch.no_grad():
            multiples = self.lstm_model(x_tensor).cpu().numpy()[0]

        # Multiples for [1-yr, 3-yr, 5-yr]
        m1 = float(max(1.02, multiples[0]))
        m3 = float(max(1.10, multiples[1]))
        m5 = float(max(1.20, multiples[2]))

        p_current = float(current_price_sqft)
        p_1yr = round(p_current * m1, 2)
        p_3yr = round(p_current * m3, 2)
        p_5yr = round(p_current * m5, 2)

        cagr_5yr = round(((p_5yr / p_current) ** (1.0 / 5.0) - 1.0) * 100.0, 2)

        return {
            "current_price_sqft": p_current,
            "forecast_1yr": p_1yr,
            "forecast_3yr": p_3yr,
            "forecast_5yr": p_5yr,
            "multiple_1yr": round(m1, 4),
            "multiple_3yr": round(m3, 4),
            "multiple_5yr": round(m5, 4),
            "expected_annual_cagr_pct": cagr_5yr,
            "bounds_1yr": [round(p_1yr * 0.95, 2), round(p_1yr * 1.05, 2)],
            "bounds_3yr": [round(p_3yr * 0.92, 2), round(p_3yr * 1.08, 2)],
            "bounds_5yr": [round(p_5yr * 0.88, 2), round(p_5yr * 1.12, 2)],
            "model_type": "PyTorch Multivariate LSTM"
        }
