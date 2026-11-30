-- PostgreSQL + PostGIS Schema for Bengaluru Real Estate Intelligence Platform
-- Complies with Section 14 Database Schema Specification

CREATE EXTENSION IF NOT EXISTS postgis;

-- 1. LOCALITIES TABLE
CREATE TABLE IF NOT EXISTS localities (
    locality_id VARCHAR(64) PRIMARY KEY,
    locality_name VARCHAR(128) NOT NULL,
    city VARCHAR(64) DEFAULT 'Bengaluru',
    latitude NUMERIC(10, 6) NOT NULL,
    longitude NUMERIC(10, 6) NOT NULL,
    zone VARCHAR(64) NOT NULL,
    admin_area VARCHAR(128) NOT NULL,
    geographical_boundary GEOMETRY(Polygon, 4326),
    description TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_localities_name ON localities(locality_name);
CREATE INDEX IF NOT EXISTS idx_localities_zone ON localities(zone);

-- 2. PROPERTIES TABLE
CREATE TABLE IF NOT EXISTS properties (
    property_id VARCHAR(64) PRIMARY KEY,
    locality_id VARCHAR(64) NOT NULL REFERENCES localities(locality_id) ON DELETE CASCADE,
    property_type VARCHAR(64) NOT NULL, -- 'Apartment', 'Villa', 'Land'
    property_area NUMERIC(10, 2) NOT NULL,
    bedrooms INTEGER DEFAULT 0,
    bathrooms INTEGER DEFAULT 0,
    property_age INTEGER DEFAULT 0,
    floor INTEGER DEFAULT 0,
    furnishing VARCHAR(64) DEFAULT 'Unfurnished',
    amenities TEXT,
    latitude NUMERIC(10, 6) NOT NULL,
    longitude NUMERIC(10, 6) NOT NULL,
    geom GEOMETRY(Point, 4326),
    data_source VARCHAR(128) NOT NULL, -- 'karnataka_rera', 'stamps_and_registration', 'synthetic_dev'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_properties_locality ON properties(locality_id);
CREATE INDEX IF NOT EXISTS idx_properties_type ON properties(property_type);

-- 3. PROPERTY_PRICES TABLE
CREATE TABLE IF NOT EXISTS property_prices (
    price_record_id SERIAL PRIMARY KEY,
    property_id VARCHAR(64) NOT NULL REFERENCES properties(property_id) ON DELETE CASCADE,
    total_price NUMERIC(14, 2) NOT NULL,
    price_per_sqft NUMERIC(10, 2) NOT NULL,
    price_type VARCHAR(64) NOT NULL, -- 'verified_transaction', 'asking_price_listing', 'estimated_synthetic'
    observation_date DATE NOT NULL,
    data_source VARCHAR(128) NOT NULL,
    data_quality_indicator VARCHAR(64) NOT NULL, -- 'high', 'medium', 'synthetic'
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_prices_property ON property_prices(property_id);
CREATE INDEX IF NOT EXISTS idx_prices_type ON property_prices(price_type);

-- 4. HISTORICAL_MARKET_DATA TABLE
CREATE TABLE IF NOT EXISTS historical_market_data (
    id SERIAL PRIMARY KEY,
    locality_id VARCHAR(64) NOT NULL REFERENCES localities(locality_id) ON DELETE CASCADE,
    property_type VARCHAR(64) NOT NULL,
    year INTEGER NOT NULL,
    average_price NUMERIC(12, 2) NOT NULL,
    median_price NUMERIC(12, 2) NOT NULL,
    minimum_price NUMERIC(12, 2) NOT NULL,
    maximum_price NUMERIC(12, 2) NOT NULL,
    rental_yield NUMERIC(6, 2) NOT NULL,
    appreciation_rate NUMERIC(6, 2) NOT NULL,
    listing_volume INTEGER DEFAULT 0,
    available_inventory INTEGER DEFAULT 0,
    annual_volatility NUMERIC(6, 2) DEFAULT 0.0,
    data_source VARCHAR(128) NOT NULL,
    is_estimated BOOLEAN DEFAULT FALSE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT unique_locality_type_year UNIQUE(locality_id, property_type, year)
);
CREATE INDEX IF NOT EXISTS idx_historical_locality_year ON historical_market_data(locality_id, year);

-- 5. RENTAL_DATA TABLE
CREATE TABLE IF NOT EXISTS rental_data (
    rental_record_id SERIAL PRIMARY KEY,
    property_id VARCHAR(64) NOT NULL REFERENCES properties(property_id) ON DELETE CASCADE,
    monthly_rent NUMERIC(10, 2) NOT NULL,
    rental_date DATE NOT NULL,
    furnishing_status VARCHAR(64) NOT NULL,
    rental_source VARCHAR(128) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_rental_prop ON rental_data(property_id);

-- 6. INFRASTRUCTURE TABLE
CREATE TABLE IF NOT EXISTS infrastructure (
    infrastructure_id VARCHAR(64) PRIMARY KEY,
    infrastructure_name VARCHAR(256) NOT NULL,
    infrastructure_type VARCHAR(128) NOT NULL, -- 'Metro Line', 'Tech Park', 'Expressway', 'Airport'
    latitude NUMERIC(10, 6) NOT NULL,
    longitude NUMERIC(10, 6) NOT NULL,
    geom GEOMETRY(Point, 4326),
    development_status VARCHAR(64) NOT NULL, -- 'Operational', 'Under Construction', 'Proposed'
    completion_date VARCHAR(64),
    impact_radius_km NUMERIC(6, 2) DEFAULT 5.0,
    data_source VARCHAR(128) DEFAULT 'Bengaluru Urban Development Authority',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_infra_type ON infrastructure(infrastructure_type);

-- 7. MARKET_INDICATORS TABLE
CREATE TABLE IF NOT EXISTS market_indicators (
    id SERIAL PRIMARY KEY,
    locality_id VARCHAR(64) NOT NULL REFERENCES localities(locality_id) ON DELETE CASCADE,
    observation_date DATE NOT NULL,
    demand_index NUMERIC(6, 2) NOT NULL,
    supply_index NUMERIC(6, 2) NOT NULL,
    rental_yield NUMERIC(6, 2) NOT NULL,
    price_volatility NUMERIC(6, 2) NOT NULL,
    infrastructure_accessibility NUMERIC(6, 2) NOT NULL,
    market_liquidity NUMERIC(6, 2) NOT NULL,
    market_balance VARCHAR(64) NOT NULL,
    risk_score NUMERIC(6, 2) NOT NULL,
    risk_category VARCHAR(32) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_indicators_locality ON market_indicators(locality_id);

-- 8. MODEL_REGISTRY TABLE
CREATE TABLE IF NOT EXISTS model_registry (
    model_id VARCHAR(64) PRIMARY KEY,
    model_name VARCHAR(128) NOT NULL,
    model_version VARCHAR(32) NOT NULL,
    training_date TIMESTAMP WITH TIME ZONE NOT NULL,
    dataset_version VARCHAR(64) NOT NULL,
    evaluation_metrics JSONB NOT NULL,
    model_artifact_location VARCHAR(512) NOT NULL,
    is_active BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

-- 9. PREDICTION_RESULTS TABLE
CREATE TABLE IF NOT EXISTS prediction_results (
    prediction_id SERIAL PRIMARY KEY,
    locality_id VARCHAR(64) REFERENCES localities(locality_id),
    property_type VARCHAR(64) NOT NULL,
    model_id VARCHAR(64) REFERENCES model_registry(model_id),
    prediction_date TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    predicted_price NUMERIC(14, 2) NOT NULL,
    forecast_duration VARCHAR(32), -- 'current', '1_year', '3_year', '5_year'
    lower_prediction_bound NUMERIC(14, 2) NOT NULL,
    upper_prediction_bound NUMERIC(14, 2) NOT NULL,
    model_uncertainty NUMERIC(6, 2) NOT NULL,
    input_features JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_predictions_locality ON prediction_results(locality_id);
