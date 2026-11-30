import React, { useState } from 'react';
import { MapContainer, TileLayer, CircleMarker, Popup } from 'react-leaflet';
import L from 'leaflet';
import { LocalitySummary, InfrastructureItem } from '../types';
import { TrainTrack, Building, ArrowUpRight, Zap } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

// Fix default leaflet icons
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.9.4/images/marker-shadow.png',
});

interface BengaluruMapProps {
  localities: LocalitySummary[];
  infrastructure?: InfrastructureItem[];
  selectedLocalityId?: string;
  onSelectLocality?: (loc: LocalitySummary) => void;
  height?: string;
}

export const BengaluruMap: React.FC<BengaluruMapProps> = ({
  localities,
  infrastructure = [],
  selectedLocalityId,
  onSelectLocality,
  height = '560px'
}) => {
  const [metricMode, setMetricMode] = useState<'price' | 'growth' | 'yield' | 'risk'>('growth');
  const [showMetro, setShowMetro] = useState(true);
  const [showTechParks, setShowTechParks] = useState(true);
  const navigate = useNavigate();

  // Color generator with Headway-inspired Neon Chartreuse palette
  const getMarkerColor = (loc: LocalitySummary) => {
    if (metricMode === 'price') {
      if (loc.base_price_sqft >= 16000) return '#F43F5E'; // Red/Pink (High luxury)
      if (loc.base_price_sqft >= 10000) return '#F59E0B'; // Amber
      if (loc.base_price_sqft >= 7500) return '#B4F469'; // Electric Chartreuse (Balanced)
      return '#10B981'; // Emerald (Affordable)
    } else if (metricMode === 'growth') {
      if (loc.growth_score >= 88) return '#B4F469'; // High growth (Electric Chartreuse)
      if (loc.growth_score >= 80) return '#10B981'; // Moderate growth
      return '#F59E0B';
    } else if (metricMode === 'yield') {
      if (loc.rental_yield >= 5.0) return '#B4F469'; // High yield
      if (loc.rental_yield >= 4.0) return '#10B981';
      return '#71806D';
    } else { // Risk
      if (loc.risk_category === 'Low') return '#B4F469';
      if (loc.risk_category === 'Moderate') return '#F59E0B';
      return '#F43F5E';
    }
  };

  const center: [number, number] = [12.9716, 77.5946];

  return (
    <div className="relative w-full rounded-2xl overflow-hidden border border-gray-200 shadow-sm bg-white">
      {/* Top Map Floating Controls */}
      <div className="absolute top-4 left-4 z-[400] flex flex-wrap items-center gap-1.5 bg-white/95 backdrop-blur-md p-1.5 rounded-xl border border-gray-200 shadow-md text-xs font-mono">
        <span className="text-[11px] uppercase tracking-wider text-gray-500 px-2 font-bold flex items-center gap-1">
          <Zap className="w-3 h-3 text-[#65A30D]" />
          Metric:
        </span>
        <button
          onClick={() => setMetricMode('growth')}
          className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
            metricMode === 'growth'
              ? 'bg-[#B4F469] text-[#070A06] border border-[#A3E635] shadow-xs'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          Growth Score
        </button>
        <button
          onClick={() => setMetricMode('yield')}
          className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
            metricMode === 'yield'
              ? 'bg-[#B4F469] text-[#070A06] border border-[#A3E635] shadow-xs'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          Rental Yield
        </button>
        <button
          onClick={() => setMetricMode('price')}
          className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
            metricMode === 'price'
              ? 'bg-[#B4F469] text-[#070A06] border border-[#A3E635] shadow-xs'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          Price / Sq.Ft
        </button>
        <button
          onClick={() => setMetricMode('risk')}
          className={`px-3 py-1.5 rounded-lg font-bold transition-all cursor-pointer ${
            metricMode === 'risk'
              ? 'bg-[#B4F469] text-[#070A06] border border-[#A3E635] shadow-xs'
              : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
          }`}
        >
          Risk Profile
        </button>
      </div>

      {/* Layer Toggles */}
      <div className="absolute top-4 right-4 z-[400] hidden sm:flex gap-2 bg-white/95 backdrop-blur-md px-3 py-2 rounded-xl border border-gray-200 shadow-md text-xs font-mono">
        <label className="flex items-center gap-1.5 cursor-pointer text-gray-700 hover:text-gray-900 transition">
          <input
            type="checkbox"
            checked={showMetro}
            onChange={(e) => setShowMetro(e.target.checked)}
            className="rounded border-gray-300 text-[#65A30D] focus:ring-0"
          />
          <TrainTrack className="w-3.5 h-3.5 text-[#65A30D]" />
          <span>Metro Lines</span>
        </label>
        <div className="w-px h-4 bg-gray-200 self-center"></div>
        <label className="flex items-center gap-1.5 cursor-pointer text-gray-700 hover:text-gray-900 transition">
          <input
            type="checkbox"
            checked={showTechParks}
            onChange={(e) => setShowTechParks(e.target.checked)}
            className="rounded border-gray-300 text-[#65A30D] focus:ring-0"
          />
          <Building className="w-3.5 h-3.5 text-amber-600" />
          <span>Tech Hubs</span>
        </label>
      </div>

      {/* Map Container */}
      <div style={{ height }}>
        <MapContainer center={center} zoom={11} scrollWheelZoom={true}>
          {/* CartoDB Voyager Clean Light Tiles */}
          <TileLayer
            attribution='&copy; <a href="https://carto.com/">CARTO</a> &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
            url="https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png"
          />

          {/* Locality Markers */}
          {localities.map((loc) => {
            const isSelected = selectedLocalityId === loc.locality_id;
            const markerColor = getMarkerColor(loc);

            return (
              <CircleMarker
                key={loc.locality_id}
                center={[loc.latitude, loc.longitude]}
                radius={isSelected ? 14 : 9}
                pathOptions={{
                  fillColor: markerColor,
                  color: isSelected ? '#111827' : '#FFFFFF',
                  weight: isSelected ? 3 : 1.5,
                  fillOpacity: isSelected ? 0.95 : 0.85
                }}
                eventHandlers={{
                  click: () => onSelectLocality && onSelectLocality(loc)
                }}
              >
                <Popup>
                  <div className="p-3 font-sans min-w-[220px]">
                    <div className="flex items-center justify-between pb-2 mb-2 border-b border-gray-200">
                      <h4 className="font-extrabold text-sm text-gray-900 tracking-tight">{loc.locality_name}</h4>
                      <span className="font-mono text-[10px] uppercase font-bold px-2 py-0.5 rounded-full bg-[#ECFCCB] text-[#3F6212] border border-[#BEF264]">
                        {loc.zone}
                      </span>
                    </div>

                    <div className="grid grid-cols-2 gap-2 text-xs font-mono my-2">
                      <div className="bg-gray-50 p-2 rounded-lg border border-gray-200">
                        <span className="text-[10px] text-gray-500 block">Base Rate</span>
                        <span className="font-bold text-gray-900 text-sm">₹{loc.base_price_sqft.toLocaleString()}</span>
                        <span className="text-[9px] text-gray-400">/sq.ft</span>
                      </div>
                      <div className="bg-gray-50 p-2 rounded-lg border border-gray-200">
                        <span className="text-[10px] text-gray-500 block">Rental Yield</span>
                        <span className="font-bold text-[#3F6212] text-sm">{loc.rental_yield}%</span>
                        <span className="text-[9px] text-gray-400">gross p.a.</span>
                      </div>
                      <div className="bg-gray-50 p-2 rounded-lg border border-gray-200">
                        <span className="text-[10px] text-gray-500 block">Growth Index</span>
                        <span className="font-bold text-gray-900 text-sm">{loc.growth_score}/100</span>
                      </div>
                      <div className="bg-gray-50 p-2 rounded-lg border border-gray-200">
                        <span className="text-[10px] text-gray-500 block">Risk Profile</span>
                        <span className={`font-bold text-xs ${loc.risk_category === 'Low' ? 'text-[#3F6212]' : 'text-amber-600'}`}>
                          {loc.risk_category} Risk
                        </span>
                      </div>
                    </div>

                    <button
                      onClick={() => navigate(`/locality?id=${loc.locality_id}`)}
                      className="w-full mt-2 inline-flex items-center justify-center gap-1.5 py-1.5 px-3 rounded-lg text-xs font-bold text-[#070A06] bg-[#B4F469] hover:bg-[#A3E635] border border-[#A3E635] transition"
                    >
                      <span>Explore Micro-Market</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </Popup>
              </CircleMarker>
            );
          })}
        </MapContainer>
      </div>

      {/* Bottom Legend */}
      <div className="px-5 py-3 bg-white border-t border-gray-200 flex flex-wrap items-center justify-between text-xs font-mono text-gray-600">
        <div className="flex items-center gap-4">
          <span className="text-gray-900 font-bold uppercase text-[10px]">Legend:</span>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#84CC16]"></span>
            <span>Top Tier (Prime)</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#10B981]"></span>
            <span>Balanced Tier</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F59E0B]"></span>
            <span>Moderate Watch</span>
          </div>
          <div className="flex items-center gap-1.5">
            <span className="w-2.5 h-2.5 rounded-full bg-[#F43F5E]"></span>
            <span>High Risk / Premium</span>
          </div>
        </div>
        <span className="text-[11px] text-gray-400 hidden md:inline">
          OpenStreetMap & CARTO Voyager GIS Engine
        </span>
      </div>
    </div>
  );
};
