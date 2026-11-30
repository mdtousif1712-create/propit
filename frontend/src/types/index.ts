export interface LocalitySummary {
  locality_id: string;
  locality_name: string;
  zone: string;
  admin_area: string;
  latitude: float;
  longitude: float;
  base_price_sqft: number;
  rental_yield: number;
  growth_score: number;
  risk_category: 'Low' | 'Moderate' | 'High';
  risk_score: number;
  demand_index: number;
  supply_index: number;
  market_balance: string;
  description?: string;
}

export type float = number;

export interface MarketOverview {
  average_property_price: number;
  median_property_price: number;
  average_price_sqft: number;
  bengaluru_10yr_cagr: number;
  current_average_rental_yield: number;
  market_demand_index: number;
  market_supply_index: number;
  market_balance: string;
  price_volatility_score: number;
  total_localities_analyzed: number;
  top_growth_localities: LocalitySummary[];
  top_rental_yield_localities: LocalitySummary[];
  highest_risk_localities: LocalitySummary[];
  most_affordable_localities: LocalitySummary[];
  property_type_distribution: Record<string, number>;
  data_freshness_date: string;
}

export interface HistoricalPoint {
  year: number;
  average_price: number;
  median_price: number;
  minimum_price: number;
  maximum_price: number;
  rental_yield: number;
  appreciation_rate: number;
  listing_volume: number;
  available_inventory: number;
  annual_volatility: number;
  data_source: string;
  is_estimated: boolean;
}

export interface LocalityHistoricalData {
  locality_id: string;
  locality_name: string;
  property_type: string;
  data_points: HistoricalPoint[];
  cagr_10yr: number;
  cagr_5yr: number;
  total_appreciation_pct: number;
  data_coverage_years: number;
}

export interface ContributingFactor {
  factor: string;
  impact: string;
  description: string;
}

export interface PropertyPricePrediction {
  estimated_price: number;
  price_per_sqft: number;
  lower_bound: number;
  upper_bound: number;
  confidence_level: 'High' | 'Moderate' | 'Cautionary';
  uncertainty_percent: number;
  std_dev_inr: number;
  contributing_factors: ContributingFactor[];
  model_version: string;
  model_architecture: string;
  locality: string;
  property_type: string;
  property_area: number;
}

export interface RentalPrediction {
  estimated_monthly_rent: number;
  estimated_annual_rent: number;
  gross_rental_yield_pct: number;
  rent_range_low: number;
  rent_range_high: number;
  rental_demand_indicator: string;
}

export interface ForecastTimelinePoint {
  year: number;
  price_sqft: number;
  lower_bound: number;
  upper_bound: number;
  is_forecast: boolean;
  data_source: string;
  is_estimated: boolean;
}

export interface ForecastResult {
  locality_id: string;
  locality_name: string;
  property_type: string;
  current_price_sqft: number;
  forecast_1yr: number;
  forecast_3yr: number;
  forecast_5yr: number;
  expected_cagr_pct: number;
  timeline: ForecastTimelinePoint[];
  model_confidence: string;
}

export interface InvestmentRankingItem {
  rank: number;
  locality_id: string;
  locality_name: string;
  zone: string;
  score: number;
  base_price_sqft: number;
  rental_yield: number;
  growth_score: number;
  risk_score: number;
  risk_category: string;
  demand_index: number;
  supply_index: number;
  nearest_metro_km: number;
  nearest_techpark_km: number;
  strategy_recommendation: string;
  key_catalysts: string[];
}

export interface InfrastructureItem {
  infrastructure_id: string;
  infrastructure_name: string;
  infrastructure_type: string;
  latitude: number;
  longitude: number;
  development_status: 'Operational' | 'Under Construction' | 'Proposed';
  completion_date?: string;
  impact_radius_km: number;
  distance_km?: number;
}

export interface NewsArticle {
  id: string;
  title: string;
  summary: string;
  locality_id: string;
  locality: string;
  sentiment: 'Positive' | 'Neutral' | 'Negative';
  sentiment_score: number;
  source: string;
  date: string;
  category: string;
}
