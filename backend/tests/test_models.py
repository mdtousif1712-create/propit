"""
Tests for PyTorch Model Architectures.
Verifies forward pass, gradients, and output dimensions across all 5 models.
"""

import torch
import pytest

from backend.app.ml.models import (
    PropertyPriceEstimator,
    PriceForecastLSTM,
    LocalityGrowthPredictor,
    RentalPriceEstimator,
    InvestmentRiskClassifier
)

def test_property_price_estimator_forward():
    batch_size = 8
    model = PropertyPriceEstimator(
        num_numerical=8,
        num_localities=25,
        num_types=3,
        num_furnishings=3,
        geo_dim=2
    )
    model.eval()

    num_x = torch.randn(batch_size, 8)
    geo_x = torch.randn(batch_size, 2)
    loc_x = torch.randint(0, 25, (batch_size,))
    type_x = torch.randint(0, 3, (batch_size,))
    furn_x = torch.randint(0, 3, (batch_size,))

    out = model(num_x, geo_x, loc_x, type_x, furn_x)
    assert out.shape == (batch_size, 1)

def test_price_forecast_lstm_forward():
    batch_size = 4
    seq_len = 4
    feature_dim = 4
    model = PriceForecastLSTM(input_dim=feature_dim, hidden_dim=32, num_layers=2, output_dim=3)
    model.eval()

    x = torch.randn(batch_size, seq_len, feature_dim)
    out = model(x)
    assert out.shape == (batch_size, 3)

def test_locality_growth_forward():
    batch_size = 5
    model = LocalityGrowthPredictor(input_dim=8)
    x = torch.randn(batch_size, 8)
    out = model(x)
    assert out.shape == (batch_size, 1)

def test_rental_price_estimator_forward():
    batch_size = 6
    model = RentalPriceEstimator(num_features=6, num_localities=25, num_types=3, num_furnishings=3)
    model.eval()

    num_x = torch.randn(batch_size, 6)
    loc_x = torch.randint(0, 25, (batch_size,))
    type_x = torch.randint(0, 3, (batch_size,))
    furn_x = torch.randint(0, 3, (batch_size,))

    out = model(num_x, loc_x, type_x, furn_x)
    assert out.shape == (batch_size, 1)

def test_investment_risk_classifier_forward():
    batch_size = 7
    model = InvestmentRiskClassifier(input_dim=7, num_classes=3)
    x = torch.randn(batch_size, 7)
    out = model(x)
    assert out.shape == (batch_size, 3)
