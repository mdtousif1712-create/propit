"""
Tests for Data Preprocessing and Feature Pipeline.
"""

import os
import pytest
import pandas as pd
import numpy as np

from backend.app.ml.preprocessing.pipeline import FeaturePipeline

def test_feature_pipeline_fit_and_transform():
    pipeline = FeaturePipeline()

    # Create dummy dataframe
    dummy_data = {
        "locality": ["Whitefield", "Indiranagar", "Electronic City", "Whitefield"],
        "property_type": ["Apartment", "Villa", "Apartment", "Land"],
        "property_area": [1200, 3200, 950, 2400],
        "bedrooms": [2, 4, 2, 0],
        "bathrooms": [2, 4, 2, 0],
        "property_age": [3, 1, 5, 0],
        "floor": [4, 0, 8, 0],
        "dist_metro_km": [1.0, 0.4, 0.8, 3.0],
        "dist_techpark_km": [1.5, 3.0, 1.0, 5.0],
        "dist_airport_km": [40.0, 38.0, 50.0, 42.0],
        "furnishing": ["Semi-Furnished", "Fully Furnished", "Unfurnished", "Unfurnished"],
        "latitude": [12.9698, 12.9784, 12.8452, 12.9700],
        "longitude": [77.7500, 77.6408, 77.6602, 77.7510],
        "price": [12000000, 55000000, 6800000, 21000000],
        "monthly_rent": [45000, 160000, 26000, 0]
    }
    df = pd.DataFrame(dummy_data)

    pipeline.fit_encoders(df)
    assert len(pipeline.locality_to_idx) == 3
    assert len(pipeline.type_to_idx) == 3

    num_s, geo_s, loc_idx, type_idx, furn_idx, targets = pipeline.prepare_price_features(df, fit=True, with_target=True)

    assert num_s.shape == (4, 8)
    assert geo_s.shape == (4, 2)
    assert loc_idx.shape == (4,)
    assert targets.shape == (4, 1)

def test_lstm_sequence_generation():
    pipeline = FeaturePipeline()
    years = list(range(2016, 2027))
    records = []
    for y in years:
        records.append({
            "locality_id": "loc-whitefield",
            "property_type": "Apartment",
            "year": y,
            "avg_price_per_sqft": 4500 + (y - 2016) * 600,
            "yoy_appreciation_pct": 10.0,
            "rental_yield_pct": 4.5,
            "listing_volume": 1200
        })
    df_hist = pd.DataFrame(records)

    seqs, targets, meta = pipeline.prepare_lstm_series(df_hist, seq_length=4)
    assert len(seqs) > 0
    assert seqs.shape[1] == 4
    assert seqs.shape[2] == 4
    assert targets.shape[1] == 3 # 1-yr, 3-yr, 5-yr
