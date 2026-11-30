"""
PyTorch Deep Learning Model Architectures for Bengaluru Real Estate Intelligence.
1. PropertyPriceEstimator: Multi-Input Deep Neural Network (Numerical + Embedding + Geospatial branches)
2. PriceForecastLSTM: Multivariate Time-Series LSTM for 1yr, 3yr, and 5yr price projections
3. LocalityGrowthPredictor: Locality Macro & Infrastructure Growth Potential Neural Network
4. RentalPriceEstimator: Multi-Branch Deep Neural Network for Rental Valuations
5. InvestmentRiskClassifier: Neural Network Classifier for Locality Risk Profiling
"""

import torch
import torch.nn as nn
import torch.nn.functional as F

class PropertyPriceEstimator(nn.Module):
    """
    Multi-Input PyTorch Architecture for Property Price Valuation.
    - Numerical Branch: Area, BHK, Baths, Age, Floor, Proximities
    - Categorical Branch: Locality, Property Type, Furnishing Embeddings
    - Geospatial Branch: Lat/Lng Coordinate Projections
    - Fusion Head with Monte Carlo Dropout for Uncertainty Estimation
    """
    def __init__(self, num_numerical=8, num_localities=30, num_types=5, num_furnishings=5, geo_dim=2):
        super().__init__()
        # Embeddings
        self.loc_embed = nn.Embedding(num_localities, 16)
        self.type_embed = nn.Embedding(num_types, 8)
        self.furn_embed = nn.Embedding(num_furnishings, 4)

        # Numerical Branch
        self.num_branch = nn.Sequential(
            nn.Linear(num_numerical, 32),
            nn.BatchNorm1d(32),
            nn.ReLU(),
            nn.Dropout(0.15)
        )

        # Geospatial Branch
        self.geo_branch = nn.Sequential(
            nn.Linear(geo_dim, 16),
            nn.BatchNorm1d(16),
            nn.ReLU(),
            nn.Linear(16, 16),
            nn.ReLU()
        )

        # Feature Fusion Dimension: 16 (loc) + 8 (type) + 4 (furn) + 32 (num) + 16 (geo) = 76
        fusion_dim = 16 + 8 + 4 + 32 + 16

        self.fusion = nn.Sequential(
            nn.Linear(fusion_dim, 128),
            nn.BatchNorm1d(128),
            nn.ReLU(),
            nn.Dropout(0.2),
            nn.Linear(128, 64),
            nn.BatchNorm1d(64),
            nn.ReLU(),
            nn.Dropout(0.15),
            nn.Linear(64, 32),
            nn.ReLU()
        )

        # Regression Head
        self.reg_head = nn.Linear(32, 1)

    def forward(self, num_x, geo_x, loc_x, type_x, furn_x):
        e_loc = self.loc_embed(loc_x)
        e_type = self.type_embed(type_x)
        e_furn = self.furn_embed(furn_x)

        h_num = self.num_branch(num_x)
        h_geo = self.geo_branch(geo_x)

        fused = torch.cat([e_loc, e_type, e_furn, h_num, h_geo], dim=1)
        h_fused = self.fusion(fused)
        out = self.reg_head(h_fused)
        return out


class PriceForecastLSTM(nn.Module):
    """
    Multivariate LSTM for Time-Series Property Price Forecasting.
    Considers sequential historical price trends, YoY velocity, yields, and listing volumes.
    Outputs multi-step predictions: 1-Year, 3-Year, and 5-Year price multiples.
    """
    def __init__(self, input_dim=4, hidden_dim=64, num_layers=2, output_dim=3, dropout=0.2):
        super().__init__()
        self.hidden_dim = hidden_dim
        self.num_layers = num_layers

        self.lstm = nn.LSTM(
            input_size=input_dim,
            hidden_size=hidden_dim,
            num_layers=num_layers,
            batch_first=True,
            dropout=dropout if num_layers > 1 else 0
        )

        self.fc = nn.Sequential(
            nn.Linear(hidden_dim, 32),
            nn.ReLU(),
            nn.Dropout(0.1),
            nn.Linear(32, output_dim)
        )

    def forward(self, x):
        # x: (batch_size, seq_len, input_dim)
        lstm_out, (hn, cn) = self.lstm(x)
        # Use representation from last temporal time-step
        last_hidden = lstm_out[:, -1, :]
        out = self.fc(last_hidden)
        return out


class LocalityGrowthPredictor(nn.Module):
    """
    Neural Network predicting forward-looking Locality Growth & Appreciation Rate.
    Inputs macro drivers: current price level, historical CAGR, infrastructure density, rental yields.
    """
    def __init__(self, input_dim=8):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(input_dim, 32),
            nn.BatchNorm1d(32),
            nn.ReLU(),
            nn.Dropout(0.1),
            nn.Linear(32, 16),
            nn.ReLU(),
            nn.Linear(16, 1) # Outputs predicted forward annual appreciation %
        )

    def forward(self, x):
        return self.net(x)


class RentalPriceEstimator(nn.Module):
    """
    Neural Network predicting Monthly Rental Valuations.
    Inputs property characteristics, area, locality embedding, and employment hub proximity.
    """
    def __init__(self, num_features=6, num_localities=30, num_types=5, num_furnishings=5):
        super().__init__()
        self.loc_embed = nn.Embedding(num_localities, 12)
        self.type_embed = nn.Embedding(num_types, 6)
        self.furn_embed = nn.Embedding(num_furnishings, 4)

        self.num_net = nn.Sequential(
            nn.Linear(num_features, 32),
            nn.BatchNorm1d(32),
            nn.ReLU(),
            nn.Dropout(0.15)
        )

        fusion_dim = 12 + 6 + 4 + 32
        self.fusion = nn.Sequential(
            nn.Linear(fusion_dim, 64),
            nn.BatchNorm1d(64),
            nn.ReLU(),
            nn.Dropout(0.15),
            nn.Linear(64, 32),
            nn.ReLU(),
            nn.Linear(32, 1)
        )

    def forward(self, num_x, loc_x, type_x, furn_x):
        e_loc = self.loc_embed(loc_x)
        e_type = self.type_embed(type_x)
        e_furn = self.furn_embed(furn_x)
        h_num = self.num_net(num_x)

        fused = torch.cat([e_loc, e_type, e_furn, h_num], dim=1)
        out = self.fusion(fused)
        return out


class InvestmentRiskClassifier(nn.Module):
    """
    Neural Network Classifier for Investment Risk Category (Low=0, Moderate=1, High=2).
    Evaluates price volatility, rental stability, demand-supply balance, and infrastructure accessibility.
    """
    def __init__(self, input_dim=7, num_classes=3):
        super().__init__()
        self.net = nn.Sequential(
            nn.Linear(input_dim, 32),
            nn.BatchNorm1d(32),
            nn.ReLU(),
            nn.Dropout(0.15),
            nn.Linear(32, 16),
            nn.ReLU(),
            nn.Linear(16, num_classes)
        )

    def forward(self, x):
        return self.net(x)
