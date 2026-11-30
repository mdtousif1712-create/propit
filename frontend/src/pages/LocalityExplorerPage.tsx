import React, { useState, useEffect } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import {
  Compass,
  Building,
  TrendingUp,
  Percent,
  TrainTrack,
  Download,
  Activity,
  ShieldCheck,
  ChevronRight,
  Zap,
  Layers
} from 'lucide-react';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid
} from 'recharts';
import { api } from '../services/api';
import { LocalitySummary, LocalityHistoricalData, ForecastResult } from '../types';
import { MetricCard } from '../components/MetricCard';

export const LocalityExplorerPage: React.FC = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [localities, setLocalities] = useState<LocalitySummary[]>([]);
  const [selectedLocId, setSelectedLocId] = useState<string>(searchParams.get('id') || 'loc-whitefield');
  const [propertyType, setPropertyType] = useState<string>('Apartment');
  const [locDetails, setLocDetails] = useState<LocalitySummary | null>(null);
  const [priceData, setPriceData] = useState<LocalityHistoricalData | null>(null);
  const [forecastData, setForecastData] = useState<ForecastResult | null>(null);
  const [loading, setLoading] = useState(true);

  // Load all localities once
  useEffect(() => {
    api.getMarketAreas().then((list) => {
      setLocalities(list);
      if (!searchParams.get('id') && list.length > 0) {
        setSelectedLocId(list[0].locality_id);
      }
    });
  }, []);

  // Update selected locality data
  useEffect(() => {
    if (!selectedLocId) return;
    setLoading(true);

    Promise.all([
      api.getLocality(selectedLocId),
      api.getLocalityPrices(selectedLocId, propertyType),
      api.getLocalityForecast(selectedLocId, propertyType)
    ])
      .then(([loc, prices, fc]) => {
        setLocDetails(loc);
        setPriceData(prices);
        setForecastData(fc);
      })
      .catch((err) => console.error('Failed to load locality data:', err))
      .finally(() => setLoading(false));
  }, [selectedLocId, propertyType]);

  const handleExportCSV = () => {
    if (!selectedLocId) return;
    const url = api.exportReportUrl(selectedLocId, propertyType, 'csv');
    window.open(url, '_blank');
  };

  const chartData = priceData?.data_points.map((p) => ({
    year: p.year,
    price: p.average_price,
    min: p.minimum_price,
    max: p.maximum_price,
    yoy: p.appreciation_rate,
    is_estimated: p.is_estimated
  })) || [];

  return (
    <div className="space-y-6">
      {/* Top Header & Selection Controls */}
      <div className="bento-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2 font-mono">
            <span className="badge-lime">
              {locDetails?.zone} Zone
            </span>
            <span className="text-xs text-gray-500">ID: {locDetails?.locality_id}</span>
          </div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-baseline gap-2">
            <span>{locDetails?.locality_name}</span>
            <span className="text-sm font-normal text-gray-500">({locDetails?.admin_area})</span>
          </h1>
          <p className="text-xs text-gray-600 font-mono mt-1 max-w-2xl">{locDetails?.description}</p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Locality Selector Dropdown */}
          <div className="flex items-center gap-1.5 bg-white border border-gray-300 rounded-xl px-3 py-1.5 font-mono shadow-xs">
            <Compass className="w-4 h-4 text-[#4D7C0F]" />
            <select
              value={selectedLocId}
              onChange={(e) => setSelectedLocId(e.target.value)}
              className="bg-transparent text-xs text-gray-900 focus:outline-none cursor-pointer"
            >
              {localities.map((l) => (
                <option key={l.locality_id} value={l.locality_id} className="bg-white text-gray-900">
                  {l.locality_name} ({l.zone})
                </option>
              ))}
            </select>
          </div>

          {/* Export Report Button */}
          <button
            onClick={handleExportCSV}
            className="btn-secondary text-xs font-mono"
          >
            <Download className="w-3.5 h-3.5 text-[#4D7C0F]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Property Category Tabs */}
      <div className="flex items-center gap-2 border-b border-gray-200 pb-3 font-mono">
        <span className="text-xs text-gray-500 uppercase tracking-wider mr-2 flex items-center gap-1">
          <Layers className="w-3.5 h-3.5 text-[#4D7C0F]" />
          <span>Category:</span>
        </span>
        {['Apartment', 'Villa', 'Land'].map((type) => (
          <button
            key={type}
            onClick={() => setPropertyType(type)}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              propertyType === type
                ? 'bg-[#B4F469] text-[#070A06] border border-[#A3E635] shadow-xs'
                : 'bg-white text-gray-600 hover:text-gray-900 border border-gray-200 hover:bg-gray-50'
            }`}
          >
            {type === 'Apartment' && 'Apartments'}
            {type === 'Villa' && 'Villas'}
            {type === 'Land' && 'Land / Plots'}
          </button>
        ))}
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <MetricCard
          title="Current Price / Sq.Ft"
          value={`₹${(priceData?.data_points.slice(-1)[0]?.average_price || locDetails?.base_price_sqft || 0).toLocaleString()}`}
          subtitle={`${propertyType} benchmark (2026)`}
          badge={`+${priceData?.cagr_10yr || 0}% CAGR`}
          badgeType="positive"
          icon={Building}
        />
        <MetricCard
          title="Gross Rental Yield"
          value={`${locDetails?.rental_yield}%`}
          subtitle="Annual gross return"
          badge={locDetails?.rental_yield && locDetails.rental_yield >= 4.5 ? 'Prime Yield' : 'Steady'}
          badgeType="positive"
          icon={Percent}
        />
        <MetricCard
          title="Growth Potential"
          value={`${locDetails?.growth_score}/100`}
          subtitle="PyTorch Model 3 Rating"
          badge={locDetails?.growth_score && locDetails.growth_score >= 85 ? 'Alpha' : 'Moderate'}
          badgeType="accent"
          icon={TrendingUp}
        />
        <MetricCard
          title="Investment Risk"
          value={`${locDetails?.risk_category} Risk`}
          subtitle={`Risk score: ${locDetails?.risk_score}/100`}
          badge={locDetails?.risk_category === 'Low' ? 'Safe Node' : 'Moderate'}
          badgeType={locDetails?.risk_category === 'Low' ? 'positive' : 'negative'}
          icon={ShieldCheck}
        />
      </div>

      {/* 10-Year Historical Price Trend Chart */}
      <div className="bento-card">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between mb-4 gap-2 border-b border-gray-100 pb-3">
          <div>
            <h3 className="text-base font-bold text-gray-900 tracking-tight">
              10-Year Historical Price Trend (2016–2026) · {locDetails?.locality_name} ({propertyType})
            </h3>
            <p className="text-xs font-mono text-gray-500">
              Total 10-Year Growth: <span className="text-[#3F6212] font-bold">+{priceData?.total_appreciation_pct}%</span> · Annualized CAGR: <span className="text-[#3F6212] font-bold">{priceData?.cagr_10yr}%</span>
            </p>
          </div>
          <div className="flex items-center gap-3 text-xs font-mono text-gray-500">
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-[#84CC16]"></span>
              <span>Avg ₹/Sq.Ft</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3 h-3 rounded-full bg-gray-300"></span>
              <span>Min-Max Range</span>
            </span>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
              <defs>
                <linearGradient id="priceGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#84CC16" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#84CC16" stopOpacity={0.0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="year" stroke="#6B7280" fontSize={11} />
              <YAxis
                stroke="#6B7280"
                fontSize={11}
                tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5E7EB', borderRadius: '12px', fontSize: '12px', color: '#111827', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                formatter={(value: any, name: string) => [
                  `₹${Number(value).toLocaleString()}`,
                  name === 'price' ? 'Average Rate' : name === 'min' ? 'Min Bound' : 'Max Bound'
                ]}
              />
              <Area type="monotone" dataKey="price" stroke="#84CC16" strokeWidth={2.5} fillOpacity={1} fill="url(#priceGradient)" />
              <Area type="monotone" dataKey="max" stroke="#D1D5DB" strokeDasharray="2 2" fill="none" />
              <Area type="monotone" dataKey="min" stroke="#D1D5DB" strokeDasharray="2 2" fill="none" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Proximity & Indicators Grid */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 font-mono">
        {/* Infrastructure Proximities */}
        <div className="bento-card space-y-3">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
            <TrainTrack className="w-4 h-4 text-[#4D7C0F]" />
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Transit Accessibility</h3>
          </div>
          <div className="space-y-2.5 text-xs">
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-gray-500">Nearest Metro Station</span>
              <span className="font-bold text-[#3F6212]">&lt; 1.5 km</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-gray-500">Distance to IT Hub</span>
              <span className="font-bold text-gray-900">&lt; 2.5 km</span>
            </div>
            <div className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 border border-gray-200">
              <span className="text-gray-500">Airport Transit Link</span>
              <span className="font-bold text-gray-700">~38 km</span>
            </div>
          </div>
        </div>

        {/* Demand & Supply Equilibrium */}
        <div className="bento-card space-y-3">
          <div className="flex items-center gap-2 border-b border-gray-100 pb-2">
            <Activity className="w-4 h-4 text-[#4D7C0F]" />
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Demand / Supply Balance</h3>
          </div>
          <div className="space-y-3">
            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-500">Buyer Demand Index</span>
                <span className="font-bold text-gray-900">{locDetails?.demand_index} / 100</span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden border border-gray-200">
                <div className="bg-[#84CC16] h-full rounded-full" style={{ width: `${locDetails?.demand_index}%` }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs mb-1">
                <span className="text-gray-500">Inventory Supply Index</span>
                <span className="font-bold text-gray-600">{locDetails?.supply_index} / 100</span>
              </div>
              <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden border border-gray-200">
                <div className="bg-gray-400 h-full rounded-full" style={{ width: `${locDetails?.supply_index}%` }}></div>
              </div>
            </div>

            <p className="text-[11px] text-gray-600 bg-gray-50 p-2.5 rounded-xl border border-gray-200">
              State: <span className="font-bold text-[#3F6212]">{locDetails?.market_balance}</span>
            </p>
          </div>
        </div>

        {/* Quick Actions Card */}
        <div className="bento-card border-[#D9F99D] flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-1">Neural Valuation Engines</h3>
            <p className="text-xs text-gray-600 mb-4 font-sans leading-relaxed">
              Run PyTorch deep learning models to estimate property values or project multi-year returns for {locDetails?.locality_name}.
            </p>
          </div>
          <div className="space-y-2">
            <button
              onClick={() => navigate(`/predict?locality=${encodeURIComponent(locDetails?.locality_name || 'Whitefield')}&property_type=${propertyType}`)}
              className="btn-lime w-full text-xs font-mono"
            >
              <span>Instant Property Valuation</span>
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
            <button
              onClick={() => navigate(`/forecast?locality_id=${selectedLocId}&property_type=${propertyType}`)}
              className="btn-secondary w-full text-xs font-mono"
            >
              <span>LSTM Multi-Year Forecast</span>
              <ChevronRight className="w-4 h-4 stroke-[2.5]" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
