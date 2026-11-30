import React, { useState, useEffect } from 'react';
import {
  TrainTrack,
  Building,
  Plane,
  Truck,
  GraduationCap,
  HeartPulse,
  Info,
  Zap,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { api } from '../services/api';
import { InfrastructureItem } from '../types';

export const InfrastructurePage: React.FC = () => {
  const [infrastructure, setInfrastructure] = useState<InfrastructureItem[]>([]);
  const [impactSummaries, setImpactSummaries] = useState<any[]>([]);
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([api.getAllInfrastructure(), api.getInfrastructureImpact()])
      .then(([infs, impacts]) => {
        setInfrastructure(infs);
        setImpactSummaries(impacts);
      })
      .catch((err) => console.error('Failed to load infrastructure data:', err))
      .finally(() => setLoading(false));
  }, []);

  const filteredInfras = infrastructure.filter((inf) => {
    if (typeFilter === 'All') return true;
    return inf.infrastructure_type === typeFilter;
  });

  const getStatusBadge = (status: string) => {
    if (status === 'Operational') {
      return 'bg-[#ECFCCB] text-[#3F6212] border-[#BEF264]';
    } else if (status === 'Under Construction') {
      return 'bg-amber-50 text-amber-700 border-amber-200';
    } else {
      return 'bg-gray-100 text-gray-700 border-gray-200';
    }
  };

  const getTypeIcon = (type: string) => {
    switch (type) {
      case 'Metro Line':
        return TrainTrack;
      case 'Tech Park':
        return Building;
      case 'Airport':
        return Plane;
      case 'Expressway':
        return Truck;
      case 'Healthcare':
        return HeartPulse;
      default:
        return GraduationCap;
    }
  };

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-2 font-mono">
          <span className="badge-lime">
            PostGIS Infrastructure Impact Engine
          </span>
          <span className="text-xs text-gray-500">18+ Monitored Transit & Tech Park Nodes</span>
        </div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">
          Transit & Urban <span className="text-[#4D7C0F]">Infrastructure Catalyst</span>
        </h1>
        <p className="text-xs font-mono text-gray-500 mt-1">
          Spatial correlation between transit accessibility (Namma Metro, Expressways) and micro-market property price appreciation.
        </p>
      </div>

      {/* Infrastructure Impact Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {impactSummaries.map((item, idx) => (
          <div key={idx} className="bento-card space-y-2">
            <div className="flex items-center justify-between border-b border-gray-100 pb-2 font-mono">
              <span className="text-xs font-bold text-gray-900 uppercase tracking-wider">{item.infrastructure_type}</span>
              <span className="badge-lime">
                +{item.avg_price_impact_pct}% Value Premium
              </span>
            </div>
            <p className="text-xs text-gray-600 leading-relaxed font-sans">{item.summary}</p>
            <div className="flex items-center gap-3 text-[10px] font-mono text-gray-400 pt-2 border-t border-gray-100">
              <span>Operational: {item.operational_count}</span>
              <span>•</span>
              <span>Under Construction: {item.under_construction_count}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-gray-200 pb-3">
        <div className="flex flex-wrap gap-1.5 text-xs font-mono">
          {['All', 'Metro Line', 'Tech Park', 'Expressway', 'Airport', 'Healthcare'].map((t) => (
            <button
              key={t}
              onClick={() => setTypeFilter(t)}
              className={`px-3 py-1.5 rounded-xl font-bold transition-all cursor-pointer ${
                typeFilter === t
                  ? 'bg-[#B4F469] text-[#070A06] border border-[#A3E635] shadow-xs'
                  : 'bg-white text-gray-600 hover:text-gray-900 border border-gray-200 hover:bg-gray-50'
              }`}
            >
              {t}
            </button>
          ))}
        </div>
        <span className="text-xs font-mono text-gray-500">{filteredInfras.length} Assets Registered</span>
      </div>

      {/* Infrastructure Table */}
      <div className="bento-card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead className="bg-gray-50 text-gray-600 border-b border-gray-200">
              <tr>
                <th className="py-3 px-4 font-bold uppercase tracking-wider">Asset Designation</th>
                <th className="py-3 px-4 font-bold uppercase tracking-wider">Classification</th>
                <th className="py-3 px-4 font-bold uppercase tracking-wider">Status</th>
                <th className="py-3 px-4 font-bold uppercase tracking-wider">Target Operational</th>
                <th className="py-3 px-4 font-bold uppercase tracking-wider">Radius Influence</th>
                <th className="py-3 px-4 font-bold uppercase tracking-wider">Centroid Coordinates</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-gray-800">
              {filteredInfras.map((inf) => {
                const Icon = getTypeIcon(inf.infrastructure_type);
                return (
                  <tr key={inf.infrastructure_id} className="hover:bg-gray-50/80 transition">
                    <td className="py-3 px-4 font-bold text-gray-900 flex items-center gap-2.5">
                      <div className="p-1.5 rounded-lg bg-[#F4F9EE] text-[#4D7C0F] border border-[#D9F99D]">
                        <Icon className="w-3.5 h-3.5" />
                      </div>
                      <span className="font-sans">{inf.infrastructure_name}</span>
                    </td>
                    <td className="py-3 px-4 text-gray-500">{inf.infrastructure_type}</td>
                    <td className="py-3 px-4">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${getStatusBadge(inf.development_status)}`}>
                        {inf.development_status}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-gray-700 text-[11px]">{inf.completion_date || 'Operational'}</td>
                    <td className="py-3 px-4 text-[#3F6212] font-bold">{inf.impact_radius_km} km radius</td>
                    <td className="py-3 px-4 text-[11px] text-gray-400">
                      {inf.latitude.toFixed(4)}, {inf.longitude.toFixed(4)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Methodological Guidance Note */}
      <div className="bento-card flex items-start gap-3.5 text-xs text-gray-600 font-mono">
        <Info className="w-4 h-4 text-[#4D7C0F] shrink-0 mt-0.5" />
        <div>
          <span className="font-bold text-gray-900 uppercase tracking-wider block mb-1">Statistical Proximity Methodology</span>
          <p className="font-sans leading-relaxed">
            Proximity to operational transit corridors and high-density IT clusters generates measurable valuation premiums.
            Infrastructure influence is modeled via spherical Euclidean decay over a 5km radius buffer mapped to BMRCL alignment plans.
          </p>
        </div>
      </div>
    </div>
  );
};
