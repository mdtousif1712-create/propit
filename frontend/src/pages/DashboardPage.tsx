import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  TrendingUp,
  Building,
  Percent,
  Activity,
  ShieldAlert,
  ArrowUpRight,
  Sparkles,
  MapPin,
  ChevronRight,
  BarChart3,
  Zap,
  Flame,
  ArrowRight
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  Cell,
  PieChart,
  Pie,
  CartesianGrid
} from 'recharts';
import { api } from '../services/api';
import { MarketOverview, LocalitySummary, InfrastructureItem, NewsArticle } from '../types';
import { MetricCard } from '../components/MetricCard';
import { BengaluruMap } from '../components/BengaluruMap';

export const DashboardPage: React.FC = () => {
  const [overview, setOverview] = useState<MarketOverview | null>(null);
  const [localities, setLocalities] = useState<LocalitySummary[]>([]);
  const [infrastructure, setInfrastructure] = useState<InfrastructureItem[]>([]);
  const [news, setNews] = useState<NewsArticle[]>([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([
      api.getMarketOverview(),
      api.getMarketAreas(),
      api.getAllInfrastructure(),
      api.getNewsSentiment()
    ])
      .then(([ov, locs, infs, newsData]) => {
        setOverview(ov);
        setLocalities(locs);
        setInfrastructure(infs);
        setNews(newsData.articles || []);
      })
      .catch((err) => console.error('Failed to load dashboard data:', err))
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-3 font-mono">
        <div className="w-10 h-10 border-4 border-[#B4F469] border-t-transparent rounded-full animate-spin"></div>
        <p className="text-xs text-[#8C9B86]">Initializing PyTorch neural graphs & Bengaluru spatial index...</p>
      </div>
    );
  }

  // Chart data for top growing localities
  const growthChartData = overview?.top_growth_localities.map((l) => ({
    name: l.locality_name,
    score: l.growth_score,
    price: l.base_price_sqft
  })) || [];

  // Property distribution pie data
  const pieData = overview?.property_type_distribution
    ? Object.entries(overview.property_type_distribution).map(([name, value]) => ({ name, value }))
    : [];
  const PIE_COLORS = ['#B4F469', '#10B981', '#F59E0B'];

  return (
    <div className="space-y-6">
      {/* High-Impact Hero Banner */}
      <div className="relative overflow-hidden rounded-3xl bg-white border border-gray-200 p-6 sm:p-8 shadow-xs bg-gradient-to-br from-white via-[#FAFDF7] to-[#F3F9EE]">
        <div className="absolute top-0 right-0 w-96 h-96 bg-[#B4F469]/20 rounded-full blur-3xl pointer-events-none -mr-20 -mt-20"></div>

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2 mb-3 font-mono">
              <span className="badge-lime">
                <Flame className="w-3.5 h-3.5 fill-current" />
                propit Intelligence Engine
              </span>
              <span className="text-[11px] text-gray-500">10-Yr Verified Historical Registry (2016–2026)</span>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-5xl font-black text-gray-900 tracking-tight leading-[1.15] flex flex-wrap items-center gap-x-3">
              <span>Real-World Valuation with</span>
              <img
                src="/propit-logo-black.png"
                alt="PROPIT"
                className="h-8 sm:h-10 lg:h-11 w-auto inline-block object-contain"
              />
            </h1>

            <p className="text-sm sm:text-base text-gray-600 mt-3 font-normal leading-relaxed">
              Multi-input PyTorch price estimation, multivariate LSTM forecasts, and PostGIS infrastructure analytics across 22 major Bengaluru micro-markets.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap gap-3">
            <button
              onClick={() => navigate('/predict')}
              className="btn-lime w-full sm:w-auto"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>Deep Valuation</span>
            </button>
            <button
              onClick={() => navigate('/forecast')}
              className="btn-secondary w-full sm:w-auto font-mono"
            >
              <TrendingUp className="w-4 h-4 text-[#4D7C0F]" />
              <span>LSTM Horizons</span>
            </button>
          </div>
        </div>
      </div>

      {/* Primary KPI Grid (6 Bento Metrics) */}
      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <MetricCard
          title="Avg Price / Sq.Ft"
          value={`₹${overview?.average_price_sqft.toLocaleString()}`}
          subtitle="City-wide average rate"
          badge="+12.4% YoY"
          badgeType="positive"
          icon={Building}
        />
        <MetricCard
          title="Median Price"
          value={`₹${((overview?.median_property_price || 0) / 10000000).toFixed(2)} Cr`}
          subtitle="Standard 1,350 sq.ft unit"
          badge="Balanced"
          badgeType="neutral"
          icon={BarChart3}
        />
        <MetricCard
          title="10-Yr City CAGR"
          value={`${overview?.bengaluru_10yr_cagr}%`}
          subtitle="2016–2026 Annualized"
          badge="Long-Term"
          badgeType="accent"
          icon={TrendingUp}
        />
        <MetricCard
          title="Avg Rental Yield"
          value={`${overview?.current_average_rental_yield}%`}
          subtitle="Tech corridor premium"
          badge="High Cashflow"
          badgeType="positive"
          icon={Percent}
        />
        <MetricCard
          title="Market Demand"
          value={`${overview?.market_demand_index}/100`}
          subtitle={overview?.market_balance || "High Demand"}
          badge="Bullish"
          badgeType="positive"
          icon={Activity}
        />
        <MetricCard
          title="Price Volatility"
          value={`${overview?.price_volatility_score}%`}
          subtitle="Low structural risk"
          badge="Stable"
          badgeType="positive"
          icon={ShieldAlert}
        />
      </div>

      {/* Interactive Map & Top Micro-Markets */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left 2 Cols: Bengaluru Map */}
        <div className="lg:col-span-2 space-y-3">
          <div className="flex items-center justify-between font-mono">
            <div className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-[#4D7C0F]" />
              <h2 className="text-sm font-bold text-gray-900 uppercase tracking-wider">Spatial Market Heatmap</h2>
            </div>
            <button
              onClick={() => navigate('/explorer')}
              className="text-xs text-[#3F6212] hover:underline font-bold flex items-center gap-1 cursor-pointer"
            >
              <span>Full Screen Map</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <BengaluruMap localities={localities} infrastructure={infrastructure} height="480px" />
        </div>

        {/* Right Col: High-Growth Frontiers */}
        <div className="space-y-4 flex flex-col justify-between">
          {/* Top Growth Card */}
          <div className="bento-card">
            <div className="flex items-center justify-between mb-3 border-b border-gray-100 pb-2 font-mono">
              <div className="flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-[#4D7C0F]" />
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Top 5 Growth Frontiers</h3>
              </div>
              <span className="text-[10px] text-gray-500">Growth Index</span>
            </div>
            <div className="space-y-2">
              {overview?.top_growth_localities.slice(0, 5).map((loc, idx) => (
                <div
                  key={loc.locality_id}
                  onClick={() => navigate(`/locality?id=${loc.locality_id}`)}
                  className="flex items-center justify-between p-2.5 rounded-xl bg-gray-50 hover:bg-[#F4F9EE] transition border border-gray-200 hover:border-[#B4F469] cursor-pointer group"
                >
                  <div className="flex items-center gap-2.5">
                    <span className="w-6 h-6 rounded-lg bg-white text-[11px] font-mono font-bold text-[#3F6212] flex items-center justify-center border border-gray-200 shadow-xs">
                      {idx + 1}
                    </span>
                    <div>
                      <span className="text-xs font-bold text-gray-900 block group-hover:text-[#3F6212] transition-colors">
                        {loc.locality_name}
                      </span>
                      <span className="text-[10px] font-mono text-gray-500">
                        ₹{loc.base_price_sqft.toLocaleString()}/sq.ft · {loc.zone}
                      </span>
                    </div>
                  </div>
                  <div className="text-right font-mono">
                    <span className="text-xs font-bold text-[#3F6212]">{loc.growth_score}</span>
                    <span className="block text-[10px] text-gray-500">{loc.rental_yield}% yield</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Top Rental Yield Card */}
          <div className="bento-card">
            <div className="flex items-center justify-between mb-3 border-b border-gray-100 pb-2 font-mono">
              <div className="flex items-center gap-2">
                <Percent className="w-4 h-4 text-[#4D7C0F]" />
                <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Top Rental Yield Hubs</h3>
              </div>
              <span className="text-[10px] text-gray-500">Gross p.a.</span>
            </div>
            <div className="space-y-2">
              {overview?.top_rental_yield_localities.slice(0, 4).map((loc) => (
                <div
                  key={loc.locality_id}
                  onClick={() => navigate(`/locality?id=${loc.locality_id}`)}
                  className="flex items-center justify-between text-xs py-2 px-2.5 rounded-xl bg-gray-50 hover:bg-[#F4F9EE] border border-gray-200 hover:border-[#B4F469] transition cursor-pointer"
                >
                  <span className="font-semibold text-gray-800">{loc.locality_name}</span>
                  <div className="flex items-center gap-2 font-mono">
                    <span className="font-bold text-[#3F6212] text-xs">{loc.rental_yield}%</span>
                    <ChevronRight className="w-3.5 h-3.5 text-gray-400" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Breakdown Row: Growth Bar Chart & Property Type Distribution */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bento-card">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-sm font-bold text-gray-900 tracking-tight">Locality Growth Score vs Valuation</h3>
              <p className="text-xs font-mono text-gray-500">Calculated by PyTorch LocalityGrowthPredictor network</p>
            </div>
            <span className="badge-lime">Neural Ranked</span>
          </div>
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={growthChartData} margin={{ top: 10, right: 10, left: -20, bottom: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#6B7280" fontSize={11} angle={-15} textAnchor="end" />
                <YAxis stroke="#6B7280" fontSize={11} domain={[0, 100]} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5E7EB', borderRadius: '12px', fontSize: '12px', color: '#111827', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                  formatter={(value: any, name: string) => [
                    name === 'score' ? `${value} / 100` : `₹${value.toLocaleString()}`,
                    name === 'score' ? 'Growth Potential' : 'Avg Rate'
                  ]}
                />
                <Bar dataKey="score" fill="#84CC16" radius={[8, 8, 0, 0]}>
                  {growthChartData.map((_, index) => (
                    <Cell key={`cell-${index}`} fill={index === 0 ? '#B4F469' : '#84CC16'} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Property Type Distribution Pie */}
        <div className="bento-card flex flex-col justify-between">
          <div>
            <h3 className="text-sm font-bold text-gray-900 mb-1">Indexed Property Inventory</h3>
            <p className="text-xs font-mono text-gray-500 mb-4">2,500 active Bengaluru records</p>
            <div className="h-44 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    innerRadius={48}
                    outerRadius={70}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {pieData.map((_, index) => (
                      <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} stroke="#FFFFFF" strokeWidth={3} />
                    ))}
                  </Pie>
                  <Tooltip
                    contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5E7EB', borderRadius: '12px', fontSize: '12px', color: '#111827', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center text-xs font-mono border-t border-gray-100 pt-3">
            <div>
              <span className="block font-bold text-[#3F6212] text-sm">{overview?.property_type_distribution?.Apartment || 0}</span>
              <span className="text-[10px] text-gray-500">Apartments</span>
            </div>
            <div>
              <span className="block font-bold text-[#10B981] text-sm">{overview?.property_type_distribution?.Villa || 0}</span>
              <span className="text-[10px] text-gray-500">Villas</span>
            </div>
            <div>
              <span className="block font-bold text-amber-600 text-sm">{overview?.property_type_distribution?.Land || 0}</span>
              <span className="text-[10px] text-gray-500">Plots / Land</span>
            </div>
          </div>
        </div>
      </div>

      {/* Real Estate News & Sentiment Feed */}
      <div className="bento-card">
        <div className="flex items-center justify-between mb-3 border-b border-gray-100 pb-2 font-mono">
          <div className="flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#4D7C0F]" />
            <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Bengaluru Market News & Sentiment NLP</h3>
          </div>
          <span className="badge-lime">
            Overall: Bullish (0.84)
          </span>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-3.5">
          {news.slice(0, 4).map((item) => (
            <div key={item.id} className="p-3.5 rounded-xl bg-gray-50 border border-gray-200 hover:border-[#B4F469] hover:shadow-xs transition-all flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-2 font-mono">
                  <span className="text-[10px] font-bold text-[#3F6212] uppercase tracking-wider">{item.category}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-[#ECFCCB] text-[#3F6212] border border-[#BEF264]">
                    {item.sentiment}
                  </span>
                </div>
                <h4 className="text-xs font-bold text-gray-900 line-clamp-2 mb-1.5 leading-snug">{item.title}</h4>
                <p className="text-[11px] text-gray-600 line-clamp-3 leading-relaxed">{item.summary}</p>
              </div>
              <div className="mt-3 pt-2.5 border-t border-gray-200 flex items-center justify-between text-[10px] font-mono text-gray-400">
                <span>{item.locality}</span>
                <span>{item.date}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
