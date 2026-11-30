"""
Historical Price Forecaster & Time-Series Horizon Generator.
Connects historical time-series observations with trained PyTorch LSTM inference.
"""

import os
import pandas as pd
import numpy as np

class MarketForecaster:
    def __init__(self, inference_engine, historical_df):
        self.engine = inference_engine
        self.df_hist = historical_df

    def forecast_locality_trajectory(self, locality_id, property_type="Apartment"):
        """
        Builds seamless historical (2016-2026) and forecasted (2027, 2029, 2031) series.
        """
        subset = self.df_hist[
            (self.df_hist["locality_id"] == locality_id) &
            (self.df_hist["property_type"] == property_type)
        ].sort_values("year")

        if subset.empty:
            raise ValueError(f"No historical records found for locality_id='{locality_id}', property_type='{property_type}'")

        # Prepare last 4 years sequence features: [norm_price, yoy, yield, vol]
        recent_4 = subset.tail(4)
        prices = recent_4["avg_price_per_sqft"].values.astype(np.float32)
        base_p = prices[0]
        norm_prices = prices / base_p
        yoy = recent_4["yoy_appreciation_pct"].values.astype(np.float32) / 100.0
        yields = recent_4["rental_yield_pct"].values.astype(np.float32) / 10.0
        vol = recent_4["listing_volume"].values.astype(np.float32) / 5000.0

        hist_feats = np.column_stack([norm_prices, yoy, yields, vol]).tolist()

        current_price = float(subset.iloc[-1]["avg_price_per_sqft"])
        last_year = int(subset.iloc[-1]["year"]) # 2026

        forecast_res = self.engine.predict_future_forecast(current_price, hist_feats)

        timeline = []
        # Add historical points
        for _, row in subset.iterrows():
            timeline.append({
                "year": int(row["year"]),
                "price_sqft": float(row["avg_price_per_sqft"]),
                "lower_bound": float(row["min_price_per_sqft"]),
                "upper_bound": float(row["max_price_per_sqft"]),
                "is_forecast": False,
                "data_source": row["data_source"],
                "is_estimated": bool(row["is_estimated"])
            })

        # Add forecast horizons: 1 year (2027), 3 years (2029), 5 years (2031)
        timeline.append({
            "year": last_year + 1,
            "price_sqft": forecast_res["forecast_1yr"],
            "lower_bound": forecast_res["bounds_1yr"][0],
            "upper_bound": forecast_res["bounds_1yr"][1],
            "is_forecast": True,
            "data_source": "pytorch_lstm_multivariate_forecast",
            "is_estimated": True
        })

        # Interpolated point for year + 2
        p_yr2 = round((forecast_res["forecast_1yr"] + forecast_res["forecast_3yr"]) / 2.0, 2)
        timeline.append({
            "year": last_year + 2,
            "price_sqft": p_yr2,
            "lower_bound": round(p_yr2 * 0.93, 2),
            "upper_bound": round(p_yr2 * 1.07, 2),
            "is_forecast": True,
            "data_source": "pytorch_lstm_multivariate_forecast",
            "is_estimated": True
        })

        timeline.append({
            "year": last_year + 3,
            "price_sqft": forecast_res["forecast_3yr"],
            "lower_bound": forecast_res["bounds_3yr"][0],
            "upper_bound": forecast_res["bounds_3yr"][1],
            "is_forecast": True,
            "data_source": "pytorch_lstm_multivariate_forecast",
            "is_estimated": True
        })

        # Interpolated point for year + 4
        p_yr4 = round((forecast_res["forecast_3yr"] + forecast_res["forecast_5yr"]) / 2.0, 2)
        timeline.append({
            "year": last_year + 4,
            "price_sqft": p_yr4,
            "lower_bound": round(p_yr4 * 0.90, 2),
            "upper_bound": round(p_yr4 * 1.10, 2),
            "is_forecast": True,
            "data_source": "pytorch_lstm_multivariate_forecast",
            "is_estimated": True
        })

        timeline.append({
            "year": last_year + 5,
            "price_sqft": forecast_res["forecast_5yr"],
            "lower_bound": forecast_res["bounds_5yr"][0],
            "upper_bound": forecast_res["bounds_5yr"][1],
            "is_forecast": True,
            "data_source": "pytorch_lstm_multivariate_forecast",
            "is_estimated": True
        })

        return {
            "locality_id": locality_id,
            "locality_name": subset.iloc[0]["locality_name"],
            "property_type": property_type,
            "current_price_sqft": current_price,
            "forecast_1yr": forecast_res["forecast_1yr"],
            "forecast_3yr": forecast_res["forecast_3yr"],
            "forecast_5yr": forecast_res["forecast_5yr"],
            "expected_cagr_pct": forecast_res["expected_annual_cagr_pct"],
            "timeline": timeline,
            "model_confidence": "High (Trained on 10-Yr Historical Sequence)"
        }
