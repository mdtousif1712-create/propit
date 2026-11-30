import React, { useState, useEffect } from 'react';
import {
  History,
  TrendingUp,
  Download,
  ShieldCheck,
  Zap
} from 'lucide-react';
import {
  ResponsiveContainer,
  ComposedChart,
  Line,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend
} from 'recharts';
import { api } from '../services/api';
import { LocalitySummary, HistoricalPoint } from '../types';

export const HistoricalPage: React.FC = () => {
  const [localities, setLocalities] = useState<LocalitySummary[]>([]);
  const [selectedLocId, setSelectedLocId] = useState<string>('loc-whitefield');
  const [propertyType, setPropertyType] = useState<string>('Apartment');
  const [historicalData, setHistoricalData] = useState<HistoricalPoint[]>([]);
  const [cagr, setCagr] = useState<number>(0);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getMarketAreas().then((list) => {
      setLocalities(list);
      if (list.length > 0) setSelectedLocId(list[0].locality_id);
    });
  }, []);

  useEffect(() => {
    if (!selectedLocId) return;
    setLoading(true);

    api.getLocalityPrices(selectedLocId, propertyType)
      .then((res) => {
        setHistoricalData(res.data_points || []);
        setCagr(res.cagr_10yr);
      })
      .catch((err) => console.error('Failed to load historical analysis:', err))
      .finally(() => setLoading(false));
  }, [selectedLocId, propertyType]);

  const handleExport = () => {
    const url = api.exportReportUrl(selectedLocId, propertyType, 'csv');
    window.open(url, '_blank');
  };

  const selectedLoc = localities.find((l) => l.locality_id === selectedLocId);

  const chartData = historicalData.map((d) => ({
    year: d.year,
    price: d.average_price,
    median: d.median_price,
    yoy: d.appreciation_rate,
    yield: d.rental_yield,
    volume: d.listing_volume,
    is_estimated: d.is_estimated
  }));

  return (
    <div className="space-y-6">
      {/* Title */}
      <div className="bento-card flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2 font-mono">
            <span className="badge-lime">
              10-Year Historical Registry (2016–2026)
            </span>
            <span className="text-xs text-gray-500">Strict Data Provenance Verification</span>
          </div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            10-Year <span className="text-[#4D7C0F]">Historical Market Series</span>
          </h1>
          <p className="text-xs font-mono text-gray-500 mt-1">
            A decade of property transactions, guidance values, and rental yields across Bengaluru micro-markets.
          </p>
        </div>

        {/* Filter & Export Controls */}
        <div className="flex flex-wrap items-center gap-3">
          <select
            value={selectedLocId}
            onChange={(e) => setSelectedLocId(e.target.value)}
            className="input-field text-xs font-sans w-auto"
          >
            {localities.map((l) => (
              <option key={l.locality_id} value={l.locality_id}>
                {l.locality_name} ({l.zone})
              </option>
            ))}
          </select>

          <div className="flex bg-gray-100 border border-gray-200 rounded-xl p-1 text-xs font-mono">
            {['Apartment', 'Villa', 'Land'].map((t) => (
              <button
                key={t}
                onClick={() => setPropertyType(t)}
                className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
                  propertyType === t
                    ? 'bg-[#B4F469] text-[#070A06] border border-[#A3E635] shadow-xs'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                {t}
              </button>
            ))}
          </div>

          <button
            onClick={handleExport}
            className="btn-secondary font-mono text-xs"
          >
            <Download className="w-3.5 h-3.5 text-[#4D7C0F]" />
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Summary Stat Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bento-card">
          <span className="text-[11px] font-mono uppercase tracking-wider text-gray-500 block mb-1">10-Yr Annualized CAGR</span>
          <span className="text-3xl font-black text-[#3F6212] font-sans">+{cagr}%</span>
          <span className="text-[10px] font-mono text-gray-400 block mt-1">2016 base to 2026</span>
        </div>

        <div className="bento-card">
          <span className="text-[11px] font-mono uppercase tracking-wider text-gray-500 block mb-1">2016 Base Rate</span>
          <span className="text-3xl font-black text-gray-700 font-sans">
            ₹{historicalData[0]?.average_price.toLocaleString() || '---'}
          </span>
          <span className="text-[10px] font-mono text-gray-400 block mt-1">per sq.ft recorded</span>
        </div>

        <div className="bento-card">
          <span className="text-[11px] font-mono uppercase tracking-wider text-gray-500 block mb-1">2026 Benchmark Rate</span>
          <span className="text-3xl font-black text-gray-900 font-sans">
            ₹{historicalData.slice(-1)[0]?.average_price.toLocaleString() || '---'}
          </span>
          <span className="text-[10px] font-mono text-gray-400 block mt-1">per sq.ft current</span>
        </div>

        <div className="bento-card">
          <span className="text-[11px] font-mono uppercase tracking-wider text-gray-500 block mb-1">Registry Provenance</span>
          <span className="text-base font-bold text-gray-900 flex items-center gap-1.5 mt-2">
            <ShieldCheck className="w-4 h-4 text-[#4D7C0F]" />
            <span>Verified Series</span>
          </span>
          <span className="text-[10px] font-mono text-gray-400 block mt-1">100% gap transparency</span>
        </div>
      </div>

      {/* Dual Axis Chart: Rate per SqFt & YoY Growth */}
      <div className="bento-card">
        <div className="flex items-center justify-between mb-4 border-b border-gray-100 pb-2">
          <div>
            <h3 className="text-sm font-bold text-gray-900 tracking-tight">
              Price Evolution & YoY Appreciation Rates · {selectedLoc?.locality_name} ({propertyType})
            </h3>
            <p className="text-xs font-mono text-gray-500">Bars = YoY Growth (%) · Line = Rate per Sq.Ft (₹)</p>
          </div>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: 10, bottom: 10 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
              <XAxis dataKey="year" stroke="#6B7280" fontSize={11} />
              <YAxis
                yAxisId="left"
                stroke="#6B7280"
                fontSize={11}
                tickFormatter={(val) => `₹${(val / 1000).toFixed(0)}k`}
              />
              <YAxis
                yAxisId="right"
                orientation="right"
                stroke="#6B7280"
                fontSize={11}
                tickFormatter={(val) => `${val}%`}
              />
              <Tooltip
                contentStyle={{ backgroundColor: '#FFFFFF', borderColor: '#E5E7EB', borderRadius: '12px', fontSize: '12px', color: '#111827', boxShadow: '0 4px 20px rgba(0,0,0,0.08)' }}
                formatter={(val: any, name: string) => [
                  name === 'price' ? `₹${Number(val).toLocaleString()}/sq.ft` : `${val}%`,
                  name === 'price' ? 'Average Price' : 'YoY Appreciation'
                ]}
              />
              <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
              <Bar yAxisId="right" dataKey="yoy" name="YoY Appreciation %" fill="#B4F469" stroke="#84CC16" radius={[4, 4, 0, 0]} opacity={0.8} />
              <Line yAxisId="left" type="monotone" dataKey="price" name="Avg Price/SqFt" stroke="#111827" strokeWidth={3} dot={{ r: 4, fill: '#65A30D' }} />
            </ComposedChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Historical Annual Table with Data Source Labels */}
      <div className="bento-card overflow-hidden p-0">
        <div className="p-4 border-b border-gray-200 flex items-center justify-between font-mono">
          <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Annual Transaction Observations</h3>
          <span className="text-[11px] text-gray-500">Section 5 Compliance: Gaps & Estimates Explicitly Tagged</span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
              <tr>
                <th className="py-3 px-4 font-bold uppercase">Year</th>
                <th className="py-3 px-4 font-bold uppercase">Avg Rate (₹/sqft)</th>
                <th className="py-3 px-4 font-bold uppercase">Median Rate</th>
                <th className="py-3 px-4 font-bold uppercase">Spread (Min–Max)</th>
                <th className="py-3 px-4 font-bold uppercase">Rental Yield</th>
                <th className="py-3 px-4 font-bold uppercase">YoY Velocity</th>
                <th className="py-3 px-4 font-bold uppercase">Annual Volatility</th>
                <th className="py-3 px-4 font-bold uppercase">Data Origin</th>
                <th className="py-3 px-4 font-bold uppercase">Provenance</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-800">
              {historicalData.map((d) => (
                <tr key={d.year} className="hover:bg-gray-50/80 transition">
                  <td className="py-2.5 px-4 font-black text-gray-900">{d.year}</td>
                  <td className="py-2.5 px-4 font-bold text-[#3F6212]">₹{d.average_price.toLocaleString()}</td>
                  <td className="py-2.5 px-4 text-gray-800">₹{d.median_price.toLocaleString()}</td>
                  <td className="py-2.5 px-4 text-gray-500 text-[11px]">
                    ₹{d.minimum_price.toLocaleString()} - ₹{d.maximum_price.toLocaleString()}
                  </td>
                  <td className="py-2.5 px-4 text-gray-900 font-bold">{d.rental_yield}%</td>
                  <td className="py-2.5 px-4 font-bold">
                    <span className={d.appreciation_rate >= 0 ? 'text-[#3F6212]' : 'text-rose-600'}>
                      {d.appreciation_rate >= 0 ? `+${d.appreciation_rate}%` : `${d.appreciation_rate}%`}
                    </span>
                  </td>
                  <td className="py-2.5 px-4 text-gray-600">{d.annual_volatility}%</td>
                  <td className="py-2.5 px-4 text-[10px] text-gray-400">{d.data_source}</td>
                  <td className="py-2.5 px-4">
                    {d.is_estimated ? (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-700 border border-amber-200">
                        Estimated Gap
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-[#ECFCCB] text-[#3F6212] border border-[#BEF264]">
                        Verified Registry
                      </span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
