"""
Data Preprocessing and Feature Engineering Pipelines for PyTorch Models.
Handles feature scaling, categorical encoding, geospatial normalization,
and chronological sequence generation for time-series LSTM models.
"""

import os
import joblib
import numpy as np
import pandas as pd
from sklearn.preprocessing import StandardScaler, MinMaxScaler

class FeaturePipeline:
    def __init__(self, models_dir=None):
        if models_dir is None:
            from backend.app.core.config import settings
            models_dir = settings.MODELS_DIR
        self.models_dir = models_dir
        
        self.num_scaler_price = StandardScaler()
        self.geo_scaler_price = MinMaxScaler()
        self.target_scaler_price = StandardScaler()

        self.num_scaler_rental = StandardScaler()
        self.target_scaler_rental = StandardScaler()

        self.locality_to_idx = {}
        self.idx_to_locality = {}
        self.type_to_idx = {}
        self.furnishing_to_idx = {}

        self.growth_scaler = StandardScaler()
        self.risk_scaler = StandardScaler()
        self.risk_label_map = {"Low": 0, "Moderate": 1, "High": 2}
        self.idx_to_risk = {0: "Low", 1: "Moderate", 2: "High"}

    def fit_encoders(self, df_props):
        df_props["locality"] = df_props["locality"].fillna("Whitefield").astype(str)
        df_props["property_type"] = df_props["property_type"].fillna("Apartment").astype(str)
        df_props["furnishing"] = df_props["furnishing"].fillna("Unfurnished").astype(str)

        localities = sorted(df_props["locality"].unique().tolist())
        self.locality_to_idx = {loc: idx for idx, loc in enumerate(localities)}
        self.idx_to_locality = {idx: loc for idx, loc in enumerate(localities)}

        prop_types = sorted(df_props["property_type"].unique().tolist())
        self.type_to_idx = {pt: idx for idx, pt in enumerate(prop_types)}

        furnishings = sorted(df_props["furnishing"].unique().tolist())
        self.furnishing_to_idx = {f: idx for idx, f in enumerate(furnishings)}

    def prepare_price_features(self, df_props, fit=False, with_target=False):
        df_props = df_props.copy()
        df_props["locality"] = df_props["locality"].fillna("Whitefield").astype(str)
        df_props["property_type"] = df_props["property_type"].fillna("Apartment").astype(str)
        df_props["furnishing"] = df_props["furnishing"].fillna("Unfurnished").astype(str)

        num_cols = ["property_area", "bedrooms", "bathrooms", "property_age", "floor", "dist_metro_km", "dist_techpark_km", "dist_airport_km"]
        geo_cols = ["latitude", "longitude"]

        for c in num_cols:
            if c not in df_props.columns:
                df_props[c] = 0.0
        for c in geo_cols:
            if c not in df_props.columns:
                df_props[c] = 12.9716 if c == "latitude" else 77.5946

        num_vals = df_props[num_cols].fillna(0).values.astype(np.float32)
        geo_vals = df_props[geo_cols].fillna(0).values.astype(np.float32)

        loc_indices = np.array([self.locality_to_idx.get(loc, 0) for loc in df_props["locality"]], dtype=np.int64)
        type_indices = np.array([self.type_to_idx.get(t, 0) for t in df_props["property_type"]], dtype=np.int64)
        furnishing_indices = np.array([self.furnishing_to_idx.get(f, 0) for f in df_props["furnishing"]], dtype=np.int64)

        if fit:
            num_scaled = self.num_scaler_price.fit_transform(num_vals)
            geo_scaled = self.geo_scaler_price.fit_transform(geo_vals)
        else:
            num_scaled = self.num_scaler_price.transform(num_vals)
            geo_scaled = self.geo_scaler_price.transform(geo_vals)

        if with_target and "price" in df_props.columns:
            if fit:
                targets = self.target_scaler_price.fit_transform(df_props[["price"]].values.astype(np.float32))
            else:
                targets = self.target_scaler_price.transform(df_props[["price"]].values.astype(np.float32))
            return num_scaled, geo_scaled, loc_indices, type_indices, furnishing_indices, targets

        return num_scaled, geo_scaled, loc_indices, type_indices, furnishing_indices

    def prepare_rental_features(self, df_props, fit=False, with_target=False):
        # Filter for properties with rental data (Apartment and Villa)
        df_rent = df_props[df_props["monthly_rent"] > 0].copy() if with_target else df_props.copy()
        df_rent["locality"] = df_rent["locality"].fillna("Whitefield").astype(str)
        df_rent["property_type"] = df_rent["property_type"].fillna("Apartment").astype(str)
        df_rent["furnishing"] = df_rent["furnishing"].fillna("Unfurnished").astype(str)

        num_cols = ["property_area", "bedrooms", "bathrooms", "property_age", "dist_metro_km", "dist_techpark_km"]
        for c in num_cols:
            if c not in df_rent.columns:
                df_rent[c] = 0.0
        num_vals = df_rent[num_cols].fillna(0).values.astype(np.float32)

        loc_indices = np.array([self.locality_to_idx.get(loc, 0) for loc in df_rent["locality"]], dtype=np.int64)
        type_indices = np.array([self.type_to_idx.get(t, 0) for t in df_rent["property_type"]], dtype=np.int64)
        furnishing_indices = np.array([self.furnishing_to_idx.get(f, 0) for f in df_rent["furnishing"]], dtype=np.int64)

        if fit:
            num_scaled = self.num_scaler_rental.fit_transform(num_vals)
        else:
            num_scaled = self.num_scaler_rental.transform(num_vals)

        if with_target and "monthly_rent" in df_rent.columns:
            if fit:
                targets = self.target_scaler_rental.fit_transform(df_rent[["monthly_rent"]].values.astype(np.float32))
            else:
                targets = self.target_scaler_rental.transform(df_rent[["monthly_rent"]].values.astype(np.float32))
            return num_scaled, loc_indices, type_indices, furnishing_indices, targets, df_rent

        return num_scaled, loc_indices, type_indices, furnishing_indices

        if fit:
            num_scaled = self.num_scaler_rental.fit_transform(num_vals)
            targets = self.target_scaler_rental.fit_transform(df_rent[["monthly_rent"]].values.astype(np.float32))
            return num_scaled, loc_indices, type_indices, furnishing_indices, targets, df_rent
        else:
            num_scaled = self.num_scaler_rental.transform(num_vals)
            return num_scaled, loc_indices, type_indices, furnishing_indices

    def prepare_lstm_series(self, df_hist, seq_length=4):
        """
        Creates temporal window sequences from 2016-2026 data.
        Features per year: [price_per_sqft_norm, yoy_appr, rental_yield, listing_vol_norm]
        Predicts: [1_year_target, 3_year_target, 5_year_target] normalized prices
        """
        sequences = []
        targets = []
        meta = []

        grouped = df_hist.groupby(["locality_id", "property_type"])
        for (loc_id, p_type), group in grouped:
            sorted_group = group.sort_values("year")
            prices = sorted_group["avg_price_per_sqft"].values.astype(np.float32)
            yoy = sorted_group["yoy_appreciation_pct"].values.astype(np.float32) / 100.0
            yields = sorted_group["rental_yield_pct"].values.astype(np.float32) / 10.0
            vol = sorted_group["listing_volume"].values.astype(np.float32) / 5000.0

            # Scale prices relative to sequence base
            base_p = prices[0]
            norm_prices = prices / base_p

            feature_matrix = np.column_stack([norm_prices, yoy, yields, vol])

            # Window length seq_length (e.g. 4 years: 2016, 2017, 2018, 2019)
            # Predict targets at t+1 (2020), t+3 (2022), t+5 (2024)
            n_years = len(sorted_group)
            for i in range(n_years - seq_length - 5 + 1):
                x_seq = feature_matrix[i : i + seq_length]
                # Future price ratios relative to last observed year
                last_obs_price = prices[i + seq_length - 1]
                t1 = prices[i + seq_length] / last_obs_price
                t3 = prices[i + seq_length + 2] / last_obs_price
                t5 = prices[i + seq_length + 4] / last_obs_price

                sequences.append(x_seq)
                targets.append([t1, t3, t5])
                meta.append({
                    "locality_id": loc_id,
                    "property_type": p_type,
                    "last_year": int(sorted_group["year"].values[i + seq_length - 1]),
                    "base_price": float(last_obs_price)
                })

        return np.array(sequences, dtype=np.float32), np.array(targets, dtype=np.float32), meta

    def save_pipeline(self, dest_path):
        os.makedirs(os.path.dirname(dest_path), exist_ok=True)
        joblib.dump(self, dest_path)
        print(f"Pipeline transformers saved -> {dest_path}")

    @classmethod
    def load_pipeline(cls, src_path):
        return joblib.load(src_path)
