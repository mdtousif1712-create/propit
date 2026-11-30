"""
Preprocess Data Script:
Fits feature pipelines, validates datasets, creates normalized splits,
and stores transformers for deep learning model training.
"""

import os
import pandas as pd
import numpy as np

import sys
sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
from backend.app.ml.preprocessing.pipeline import FeaturePipeline

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SYNTHETIC_DIR = os.path.join(BASE_DIR, "data", "synthetic")
PROCESSED_DIR = os.path.join(BASE_DIR, "data", "processed")
MODELS_DIR = os.path.join(BASE_DIR, "models")

def main():
    print("Beginning Feature Preprocessing & Pipeline Validation...")
    props_path = os.path.join(SYNTHETIC_DIR, "bengaluru_properties_dev.csv")
    hist_path = os.path.join(PROCESSED_DIR, "bengaluru_historical_10yr.csv")

    if not os.path.exists(props_path) or not os.path.exists(hist_path):
        raise FileNotFoundError("Raw/Synthetic datasets not found! Run scripts/ingest_data.py first.")

    df_props = pd.read_csv(props_path)
    df_hist = pd.read_csv(hist_path)

    pipeline = FeaturePipeline(models_dir=MODELS_DIR)
    pipeline.fit_encoders(df_props)

    # 1. Price features
    num_scaled, geo_scaled, loc_idx, type_idx, furn_idx, targets = pipeline.prepare_price_features(df_props, fit=True, with_target=True)
    print(f"Price Estimation features ready: Num={num_scaled.shape}, Geo={geo_scaled.shape}, Loc={loc_idx.shape}, Targets={targets.shape}")

    # 2. Rental features
    r_num, r_loc, r_type, r_furn, r_targets, df_rent = pipeline.prepare_rental_features(df_props, fit=True, with_target=True)
    print(f"Rental Estimation features ready: Num={r_num.shape}, Targets={r_targets.shape}")

    # 3. LSTM Time-Series Sequences
    seqs, targets_lstm, meta = pipeline.prepare_lstm_series(df_hist, seq_length=4)
    print(f"LSTM Sequences generated: X={seqs.shape}, Y={targets_lstm.shape}, Sequences count={len(meta)}")

    # Save pipeline
    out_file = os.path.join(MODELS_DIR, "model_registry", "feature_pipeline.joblib")
    pipeline.save_pipeline(out_file)
    print("Data Preprocessing successfully executed!")

if __name__ == "__main__":
    main()
