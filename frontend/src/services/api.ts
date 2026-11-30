import axios from 'axios';
import {
  MarketOverview,
  LocalitySummary,
  LocalityHistoricalData,
  PropertyPricePrediction,
  RentalPrediction,
  ForecastResult,
  InvestmentRankingItem,
  InfrastructureItem,
  NewsArticle
} from '../types';

const API_BASE = (import.meta as any).env?.VITE_API_BASE_URL || '/api/v1';

const apiClient = axios.create({
  baseURL: API_BASE,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

export const api = {
  // Market Endpoints
  getMarketOverview: async (): Promise<MarketOverview> => {
    const res = await apiClient.get<MarketOverview>('/market/overview');
    return res.data;
  },

  getMarketAreas: async (): Promise<LocalitySummary[]> => {
    const res = await apiClient.get<LocalitySummary[]>('/market/areas');
    return res.data;
  },

  getHistoricalData: async (params?: {
    locality_id?: string;
    property_type?: string;
    start_year?: number;
    end_year?: number;
  }) => {
    const res = await apiClient.get('/market/historical', { params });
    return res.data;
  },

  // Locality Endpoints
  getLocality: async (areaId: string): Promise<LocalitySummary> => {
    const res = await apiClient.get<LocalitySummary>(`/areas/${areaId}`);
    return res.data;
  },

  getLocalityPrices: async (areaId: string, propertyType = 'Apartment'): Promise<LocalityHistoricalData> => {
    const res = await apiClient.get<LocalityHistoricalData>(`/areas/${areaId}/prices`, {
      params: { property_type: propertyType }
    });
    return res.data;
  },

  getLocalityForecast: async (areaId: string, propertyType = 'Apartment'): Promise<ForecastResult> => {
    const res = await apiClient.get<ForecastResult>(`/areas/${areaId}/forecast`, {
      params: { property_type: propertyType }
    });
    return res.data;
  },

  getLocalityIndicators: async (areaId: string) => {
    const res = await apiClient.get(`/areas/${areaId}/indicators`);
    return res.data;
  },

  // Deep Learning Prediction Endpoints
  predictPropertyPrice: async (payload: {
    locality: string;
    property_type: string;
    property_area: number;
    bedrooms: number;
    bathrooms: number;
    property_age: number;
    floor: number;
    furnishing: string;
  }): Promise<PropertyPricePrediction> => {
    const res = await apiClient.post<PropertyPricePrediction>('/predictions/property-price', payload);
    return res.data;
  },

  predictRentalPrice: async (payload: {
    locality: string;
    property_type: string;
    property_area: number;
    bedrooms: number;
    bathrooms: number;
    property_age: number;
    furnishing: string;
    price?: number;
  }): Promise<RentalPrediction> => {
    const res = await apiClient.post<RentalPrediction>('/predictions/rental-price', payload);
    return res.data;
  },

  predictForecast: async (payload: {
    locality_id: string;
    property_type: string;
  }): Promise<ForecastResult> => {
    const res = await apiClient.post<ForecastResult>('/predictions/price-forecast', payload);
    return res.data;
  },

  getModelPerformance: async () => {
    const res = await apiClient.get('/predictions/model-performance');
    return res.data;
  },

  // Investment Endpoints
  getInvestmentRankings: async (strategy = 'capital_appreciation'): Promise<{
    strategy: string;
    strategy_description: string;
    scoring_methodology: string;
    total_localities: number;
    rankings: InvestmentRankingItem[];
  }> => {
    const res = await apiClient.get('/investments/rankings', { params: { strategy } });
    return res.data;
  },

  getInvestmentRisk: async () => {
    const res = await apiClient.get('/investments/risk');
    return res.data;
  },

  compareLocalities: async (areaIds: string[]) => {
    const params = new URLSearchParams();
    areaIds.forEach(id => params.append('area_ids', id));
    const res = await apiClient.get('/investments/compare', { params });
    return res.data;
  },

  // Infrastructure Endpoints
  getAllInfrastructure: async (): Promise<InfrastructureItem[]> => {
    const res = await apiClient.get<InfrastructureItem[]>('/infrastructure/all');
    return res.data;
  },

  getLocalityInfrastructure: async (areaId: string) => {
    const res = await apiClient.get(`/infrastructure/areas/${areaId}`);
    return res.data;
  },

  getInfrastructureImpact: async () => {
    const res = await apiClient.get('/infrastructure/impact');
    return res.data;
  },

  // News Sentiment
  getNewsSentiment: async (): Promise<{
    status: string;
    total_articles: number;
    overall_market_sentiment: string;
    average_sentiment_score: number;
    sentiment_distribution: Record<string, number>;
    articles: NewsArticle[];
  }> => {
    const res = await apiClient.get('/sentiment/overview');
    return res.data;
  },

  // Platform Status
  getDataStatus: async () => {
    const res = await apiClient.get('/data/status');
    return res.data;
  },

  getDataSources: async () => {
    const res = await apiClient.get('/data/sources');
    return res.data;
  },

  exportReportUrl: (localityId: string, propertyType = 'Apartment', format = 'csv') => {
    return `${API_BASE}/reports/export?locality_id=${encodeURIComponent(localityId)}&property_type=${encodeURIComponent(propertyType)}&format=${format}`;
  }
};
