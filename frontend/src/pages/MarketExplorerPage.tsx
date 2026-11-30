import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, MapPin, Compass, ArrowRight, Zap, ChevronRight } from 'lucide-react';
import { api } from '../services/api';
import { LocalitySummary, InfrastructureItem } from '../types';
import { BengaluruMap } from '../components/BengaluruMap';

export const MarketExplorerPage: React.FC = () => {
  const [localities, setLocalities] = useState<LocalitySummary[]>([]);
  const [infrastructure, setInfrastructure] = useState<InfrastructureItem[]>([]);
  const [selectedLocality, setSelectedLocality] = useState<LocalitySummary | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    Promise.all([api.getMarketAreas(), api.getAllInfrastructure()])
      .then(([locs, infs]) => {
        setLocalities(locs);
        setInfrastructure(infs);
        if (locs.length > 0) setSelectedLocality(locs[0]);
      })
      .catch((err) => console.error('Failed to load map explorer:', err))
      .finally(() => setLoading(false));
  }, []);

  const filteredLocalities = localities.filter((l) => {
    const matchesSearch = l.locality_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          l.admin_area.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesZone = zoneFilter === 'All' || l.zone.toLowerCase().includes(zoneFilter.toLowerCase());
    return matchesSearch && matchesZone;
  });

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-2 font-mono">
            <span className="badge-lime">
              OpenStreetMap GIS
            </span>
            <span className="text-xs text-gray-500">PostGIS Coordinates & Metro Corridors</span>
          </div>
          <h1 className="text-3xl font-black text-gray-900 tracking-tight">
            Spatial <span className="text-[#4D7C0F]">Market Explorer</span>
          </h1>
          <p className="text-xs font-mono text-gray-500 mt-1">
            Real-world geospatial layer mapping 22 Bengaluru micro-markets, Namma Metro transit links, and commercial IT parks.
          </p>
        </div>

        {/* Search & Filter Controls */}
        <div className="flex flex-wrap items-center gap-2.5 font-mono">
          <div className="relative">
            <Search className="w-4 h-4 text-gray-400 absolute left-3 top-3" />
            <input
              type="text"
              placeholder="Filter micro-market..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="bg-white border border-gray-300 rounded-xl pl-9 pr-3 py-2 text-xs text-gray-900 placeholder-gray-400 focus:outline-none focus:border-[#84CC16] focus:ring-1 focus:ring-[#84CC16] shadow-xs w-48 sm:w-56"
            />
          </div>

          <select
            value={zoneFilter}
            onChange={(e) => setZoneFilter(e.target.value)}
            className="input-field text-xs w-auto cursor-pointer"
          >
            <option value="All">All 5 Zones</option>
            <option value="East">East (Whitefield / ORR)</option>
            <option value="South">South (ECity / Koramangala)</option>
            <option value="North">North (Hebbal / Yelahanka)</option>
            <option value="West">West (Rajajinagar / Kengeri)</option>
            <option value="Central">Central (Indiranagar / CBD)</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-5">
        {/* Map Container */}
        <div className="lg:col-span-3">
          <BengaluruMap
            localities={filteredLocalities}
            infrastructure={infrastructure}
            selectedLocalityId={selectedLocality?.locality_id}
            onSelectLocality={(loc) => setSelectedLocality(loc)}
            height="620px"
          />
        </div>

        {/* Selected Locality Details Drawer */}
        <div className="bento-card flex flex-col justify-between">
          {selectedLocality ? (
            <div className="space-y-4 font-mono">
              <div>
                <div className="flex items-center justify-between">
                  <span className="badge-lime">
                    {selectedLocality.zone} Zone
                  </span>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    selectedLocality.risk_category === 'Low'
                      ? 'bg-[#ECFCCB] text-[#3F6212] border-[#BEF264]'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    {selectedLocality.risk_category} Risk
                  </span>
                </div>

                <h3 className="text-xl font-black text-gray-900 mt-3 font-sans tracking-tight">{selectedLocality.locality_name}</h3>
                <p className="text-xs text-gray-500">{selectedLocality.admin_area} Division</p>
                {selectedLocality.description && (
                  <p className="text-xs text-gray-600 mt-2.5 bg-gray-50 p-3 rounded-xl border border-gray-200 font-sans leading-relaxed">
                    {selectedLocality.description}
                  </p>
                )}
              </div>

              {/* Metric stats */}
              <div className="grid grid-cols-2 gap-2 text-xs">
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-[10px] text-gray-400 uppercase block">Base Rate</span>
                  <span className="text-sm font-bold text-[#3F6212]">₹{selectedLocality.base_price_sqft.toLocaleString()}</span>
                  <span className="text-[9px] text-gray-400">/sq.ft</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-[10px] text-gray-400 uppercase block">Rental Yield</span>
                  <span className="text-sm font-bold text-gray-900">{selectedLocality.rental_yield}%</span>
                  <span className="text-[9px] text-gray-400">gross p.a.</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-[10px] text-gray-400 uppercase block">Growth Index</span>
                  <span className="text-sm font-bold text-gray-900">{selectedLocality.growth_score}/100</span>
                </div>
                <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                  <span className="text-[10px] text-gray-400 uppercase block">Buyer Demand</span>
                  <span className="text-sm font-bold text-[#3F6212]">{selectedLocality.demand_index}/100</span>
                </div>
              </div>

              <div className="p-3 bg-gray-50 rounded-xl border border-gray-200 text-xs">
                <span className="text-[10px] text-gray-400 uppercase block mb-1">Market State</span>
                <span className="font-bold text-gray-900">{selectedLocality.market_balance}</span>
              </div>

              {/* Action buttons */}
              <div className="space-y-2 pt-2">
                <button
                  onClick={() => navigate(`/locality?id=${selectedLocality.locality_id}`)}
                  className="btn-lime w-full text-xs font-mono"
                >
                  <Compass className="w-3.5 h-3.5" />
                  <span>Deep Dive Locality</span>
                </button>
                <button
                  onClick={() => navigate(`/predict?locality=${encodeURIComponent(selectedLocality.locality_name)}`)}
                  className="btn-secondary w-full text-xs font-mono"
                >
                  <span>Value Custom Property</span>
                  <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <div className="text-center py-16 text-gray-400 text-xs font-mono">
              Click any pin on the map to inspect real-time micro-market indicators.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
