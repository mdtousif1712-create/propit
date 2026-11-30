import React, { useState, useEffect } from 'react';
import {
  Scale,
  Check,
  Zap,
  ArrowUpDown
} from 'lucide-react';
import {
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
  Legend,
  Tooltip,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid
} from 'recharts';
import { api } from '../services/api';
import { LocalitySummary } from '../types';

export const ComparisonPage: React.FC = () => {
  const [allLocalities, setAllLocalities] = useState<LocalitySummary[]>([]);
  const [selectedIds, setSelectedIds] = useState<string[]>([
    'loc-whitefield',
    'loc-indiranagar',
    'loc-electronic-city'
  ]);
  const [comparisonData, setComparisonData] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    api.getMarketAreas().then((list) => {
      setAllLocalities(list);
    });
  }, []);

  useEffect(() => {
    if (selectedIds.length === 0) return;
    setLoading(true);

    api.compareLocalities(selectedIds)
      .then((res) => {
        setComparisonData(res.localities || []);
      })
      .catch((err) => console.error('Failed to compare localities:', err))
      .finally(() => setLoading(false));
  }, [selectedIds]);

  const handleToggleLocality = (id: string) => {
    if (selectedIds.includes(id)) {
      if (selectedIds.length > 2) {
        setSelectedIds(selectedIds.filter((item) => item !== id));
      }
    } else {
      if (selectedIds.length < 5) {
        setSelectedIds([...selectedIds, id]);
      }
    }
  };

  // Prepare normalized radar data (0 to 100 scale)
  const radarMetrics = [
    { metric: 'Price Level', key: 'base_price_sqft', max: 20000 },
    { metric: 'Rental Yield', key: 'rental_yield', max: 6.0 },
    { metric: 'Growth Potential', key: 'growth_score', max: 100 },
    { metric: 'Demand Index', key: 'demand_index', max: 100 },
    { metric: 'Low Risk', key: 'risk_score', max: 100, invert: true },
    { metric: '10-Yr CAGR', key: 'cagr_10yr', max: 15.0 }
  ];

  const radarChartData = radarMetrics.map((m) => {
    const item: any = { subject: m.metric };
    comparisonData.forEach((loc) => {
      let val = loc[m.key] || 0;
      if (m.invert) {
        val = 100 - val; // Invert risk score so higher = safer
      }
      item[loc.locality_name] = Math.round((val / m.max) * 100);
    });
    return item;
  });

  const COLORS = ['#B4F469', '#10B981', '#06B6D4', '#F59E0B', '#F43F5E'];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2 font-mono">
            <span className="badge-lime">
              Cross-Market Benchmarking
            </span>
            <span className="text-xs text-gray-500">Side-by-Side Analytics Engine</span>
          </div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            Locality <span className="text-[#4D7C0F]">Comparison Matrix</span>
          </h1>
          <p className="text-xs font-mono text-gray-500 mt-1">
            Compare 2 to 5 Bengaluru corridors across rates, cashflow yields, and infrastructure proximity.
          </p>
        </div>

        {/* Selected chips */}
        <div className="flex flex-wrap items-center gap-2 font-mono">
          {selectedIds.map((id) => {
            const loc = allLocalities.find((l) => l.locality_id === id);
            return (
              <span
                key={id}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white border border-[#A3E635] text-xs font-bold text-[#3F6212] rounded-xl shadow-xs"
              >
                <span>{loc?.locality_name || id}</span>
                {selectedIds.length > 2 && (
                  <button
                    onClick={() => handleToggleLocality(id)}
                    className="hover:text-rose-500 cursor-pointer ml-1 text-sm font-bold"
                  >
                    ×
                  </button>
                )}
              </span>
            );
          })}
        </div>
      </div>

      {/* Quick Select Locality Selector Pills */}
      <div className="bento-card">
        <span className="text-xs font-mono font-bold text-gray-500 uppercase tracking-wider block mb-3">
          Select Corridors to Benchmark (2–5 active):
        </span>
        <div className="flex flex-wrap gap-2">
          {allLocalities.map((loc) => {
            const isSelected = selectedIds.includes(loc.locality_id);
            return (
              <button
                key={loc.locality_id}
                onClick={() => handleToggleLocality(loc.locality_id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-mono font-bold transition-all cursor-pointer border flex items-center gap-1.5 ${
                  isSelected
                    ? 'bg-[#B4F469] text-[#070A06] border-[#A3E635] shadow-xs'
                    : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                }`}
              >
                {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                <span>{loc.locality_name}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Radar Chart & Bar Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Radar Profile */}
        <div className="bento-card">
          <h3 className="text-sm font-bold text-gray-900 mb-1">Multi-Dimensional Capability Radar</h3>
          <p className="text-xs font-mono text-gray-500 mb-4">Normalized score comparison across 6 quantitative dimensions</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <RadarChart data={radarChartData}>
                <PolarGrid stroke="#E5E7EB" />
                <PolarAngleAxis dataKey="subject" stroke="#6B7280" fontSize={11} />
                <PolarRadiusAxis stroke="#E5E7EB" domain={[0, 100]} />
                {comparisonData.map((loc, idx) => (
                  <Radar
                    key={loc.locality_id}
                    name={loc.locality_name}
                    dataKey={loc.locality_name}
                    stroke={COLORS[idx % COLORS.length]}
                    fill={COLORS[idx % COLORS.length]}
                    fillOpacity={0.25}
                  />
                ))}
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px', color: '#111827' }} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5E7EB', borderRadius: '12px', fontSize: '12px', color: '#111827', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Price & Yield Bar Chart */}
        <div className="bento-card">
          <h3 className="text-sm font-bold text-gray-900 mb-1">Rate per Sq.Ft Comparison (₹)</h3>
          <p className="text-xs font-mono text-gray-500 mb-4">Base price per sq.ft across selected localities</p>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={comparisonData.map((c) => ({
                  name: c.locality_name,
                  price: c.base_price_sqft,
                  yield: c.rental_yield
                }))}
                margin={{ top: 10, right: 10, left: 0, bottom: 20 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#6B7280" fontSize={11} />
                <YAxis
                  stroke="#6B7280"
                  fontSize={11}
                  tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
                />
                <Tooltip
                  contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5E7EB', borderRadius: '12px', fontSize: '12px', color: '#111827', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                  formatter={(val: any) => [`₹${Number(val).toLocaleString()}/sq.ft`, 'Avg Rate']}
                />
                <Bar dataKey="price" fill="#84CC16" radius={[8, 8, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Comprehensive Side-by-Side Comparison Table */}
      <div className="bento-card overflow-hidden p-0">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between font-mono">
          <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Side-by-Side Indicator Matrix</h3>
          <span className="text-[11px] text-gray-500">Comparing {comparisonData.length} Localities</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
              <tr>
                <th className="py-3 px-4 font-bold uppercase tracking-wider">Analytical Metric</th>
                {comparisonData.map((loc) => (
                  <th key={loc.locality_id} className="py-3 px-4 font-bold text-gray-900">
                    {loc.locality_name} ({loc.zone})
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-800">
              <tr>
                <td className="py-3 px-4 font-medium text-gray-500">Average Rate / Sq.Ft</td>
                {comparisonData.map((loc) => (
                  <td key={loc.locality_id} className="py-3 px-4 font-bold text-[#3F6212] text-sm">
                    ₹{loc.base_price_sqft.toLocaleString()}
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-gray-500">Gross Rental Yield</td>
                {comparisonData.map((loc) => (
                  <td key={loc.locality_id} className="py-3 px-4 font-bold text-gray-900 text-sm">
                    {loc.rental_yield}%
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-gray-500">Growth Potential Score</td>
                {comparisonData.map((loc) => (
                  <td key={loc.locality_id} className="py-3 px-4 font-bold text-gray-900">
                    {loc.growth_score} / 100
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-gray-500">10-Year Annualized CAGR</td>
                {comparisonData.map((loc) => (
                  <td key={loc.locality_id} className="py-3 px-4 text-[#3F6212] font-bold">
                    +{loc.cagr_10yr}% / yr
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-gray-500">Market Demand Index</td>
                {comparisonData.map((loc) => (
                  <td key={loc.locality_id} className="py-3 px-4 text-gray-900 font-medium">
                    {loc.demand_index} / 100
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-gray-500">Available Supply Index</td>
                {comparisonData.map((loc) => (
                  <td key={loc.locality_id} className="py-3 px-4 text-gray-600 font-medium">
                    {loc.supply_index} / 100
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-gray-500">Investment Risk Tier</td>
                {comparisonData.map((loc) => (
                  <td key={loc.locality_id} className="py-3 px-4">
                    <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                      loc.risk_category === 'Low'
                        ? 'bg-[#ECFCCB] text-[#3F6212] border-[#BEF264]'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}>
                      {loc.risk_category} ({loc.risk_score})
                    </span>
                  </td>
                ))}
              </tr>
              <tr>
                <td className="py-3 px-4 font-medium text-gray-500">Market Equilibrium</td>
                {comparisonData.map((loc) => (
                  <td key={loc.locality_id} className="py-3 px-4 text-gray-500 text-[11px]">
                    {loc.market_balance}
                  </td>
                ))}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
