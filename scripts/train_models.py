"""
Complete Deep Learning Training Pipeline for Bengaluru Real Estate Intelligence.
Trains all 5 PyTorch models, calculates empirical evaluation metrics,
saves weights to models/ subdirectories, and registers metadata in models/model_registry/registry.json.
"""

import os
import sys
import json
import pandas as pd
import torch

sys.path.append(os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from backend.app.ml.preprocessing.pipeline import FeaturePipeline
from backend.app.ml.training.trainer import ModelTrainer

BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
DATA_DIR = os.path.join(BASE_DIR, "data")
MODELS_DIR = os.path.join(BASE_DIR, "models")
SYNTHETIC_DIR = os.path.join(DATA_DIR, "synthetic")
PROCESSED_DIR = os.path.join(DATA_DIR, "processed")

def main():
    print("="*70)
    print("STARTING PYTORCH DEEP LEARNING MODEL TRAINING PIPELINE")
    print("="*70)

    # 1. Load pipeline and data
    pipe_path = os.path.join(MODELS_DIR, "model_registry", "feature_pipeline.joblib")
    if not os.path.exists(pipe_path):
        print("Feature pipeline not found. Running preprocessing first...")
        import subprocess
        subprocess.run(["python", os.path.join(BASE_DIR, "scripts", "preprocess_data.py")], check=True)

    pipeline = FeaturePipeline.load_pipeline(pipe_path)

    props_csv = os.path.join(SYNTHETIC_DIR, "bengaluru_properties_dev.csv")
    hist_csv = os.path.join(PROCESSED_DIR, "bengaluru_historical_10yr.csv")
    locs_json = os.path.join(PROCESSED_DIR, "bengaluru_localities.json")

    df_props = pd.read_csv(props_csv)
    df_hist = pd.read_csv(hist_csv)
    with open(locs_json, "r", encoding="utf-8") as f:
        localities = json.load(f)

    trainer = ModelTrainer(models_dir=MODELS_DIR)
    registry = {}

    # Train Model 1: Property Price Estimation
    m1_metrics, _ = trainer.train_price_model(pipeline, df_props, epochs=35, batch_size=64)
    registry["property_price_estimation"] = m1_metrics

    # Train Model 2: Multivariate Time-Series LSTM Forecaster
    m2_metrics, _ = trainer.train_lstm_model(pipeline, df_hist, epochs=40, batch_size=16)
    registry["price_forecasting_lstm"] = m2_metrics

    # Train Model 3: Locality Growth Predictor
    m3_metrics, _ = trainer.train_growth_model(localities, epochs=50)
    registry["locality_growth"] = m3_metrics

    # Train Model 4: Rental Price Estimator
    m4_metrics, _ = trainer.train_rental_model(pipeline, df_props, epochs=30, batch_size=64)
    registry["rental_estimation"] = m4_metrics

    # Train Model 5: Investment Risk Classifier
    m5_metrics, _ = trainer.train_risk_model(localities, epochs=60)
    registry["risk_classification"] = m5_metrics

    # Save to Model Registry
    reg_file = os.path.join(MODELS_DIR, "model_registry", "registry.json")
    with open(reg_file, "w", encoding="utf-8") as f:
        json.dump(registry, f, indent=2)

    print("\n" + "="*70)
    print(f"ALL 5 DEEP LEARNING MODELS SUCCESSFULLY TRAINED & REGISTERED!")
    print(f"Model Registry saved to: {reg_file}")
    print("="*70)

if __name__ == "__main__":
    main()
