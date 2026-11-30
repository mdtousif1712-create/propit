import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  Calculator,
  ShieldCheck,
  CheckCircle2,
  Percent,
  Zap,
  Sparkles,
  Layers,
  ArrowRight
} from 'lucide-react';
import { api } from '../services/api';
import { LocalitySummary, PropertyPricePrediction, RentalPrediction } from '../types';

export const PricePredictorPage: React.FC = () => {
  const [searchParams] = useSearchParams();

  const [localities, setLocalities] = useState<LocalitySummary[]>([]);
  const [locality, setLocality] = useState<string>(searchParams.get('locality') || 'Whitefield');
  const [propertyType, setPropertyType] = useState<string>(searchParams.get('property_type') || 'Apartment');
  const [area, setArea] = useState<number>(1450);
  const [bedrooms, setBedrooms] = useState<number>(3);
  const [bathrooms, setBathrooms] = useState<number>(3);
  const [age, setAge] = useState<number>(2);
  const [floor, setFloor] = useState<number>(6);
  const [furnishing, setFurnishing] = useState<string>('Semi-Furnished');

  const [loading, setLoading] = useState(false);
  const [prediction, setPrediction] = useState<PropertyPricePrediction | null>(null);
  const [rental, setRental] = useState<RentalPrediction | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api.getMarketAreas().then((list) => {
      setLocalities(list);
      if (!searchParams.get('locality') && list.length > 0) {
        setLocality(list[0].locality_name);
      }
    });
  }, []);

  // Run initial prediction on mount
  useEffect(() => {
    handlePredict();
  }, [locality, propertyType]);

  const handlePredict = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const predRes = await api.predictPropertyPrice({
        locality,
        property_type: propertyType,
        property_area: Number(area),
        bedrooms: propertyType === 'Land' ? 0 : Number(bedrooms),
        bathrooms: propertyType === 'Land' ? 0 : Number(bathrooms),
        property_age: propertyType === 'Land' ? 0 : Number(age),
        floor: propertyType === 'Apartment' ? Number(floor) : 0,
        furnishing: propertyType === 'Land' ? 'N/A' : furnishing
      });
      setPrediction(predRes);

      if (propertyType !== 'Land') {
        const rentRes = await api.predictRentalPrice({
          locality,
          property_type: propertyType,
          property_area: Number(area),
          bedrooms: Number(bedrooms),
          bathrooms: Number(bathrooms),
          property_age: Number(age),
          furnishing,
          price: predRes.estimated_price
        });
        setRental(rentRes);
      } else {
        setRental(null);
      }
    } catch (err: any) {
      setError(err?.response?.data?.detail || 'Failed to generate deep learning valuation.');
    } finally {
      setLoading(false);
    }
  };

  const formatINR = (val: number) => {
    if (val >= 10000000) {
      return `₹${(val / 10000000).toFixed(2)} Cr`;
    }
    return `₹${(val / 100000).toFixed(2)} Lakh`;
  };

  return (
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-2 font-mono">
          <span className="badge-lime">
            Model 1: PropertyPriceEstimator
          </span>
          <span className="text-xs text-gray-500">Monte Carlo Uncertainty Sampling (N=25)</span>
        </div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">
          Deep Learning <span className="text-[#4D7C0F]">Property Valuation</span>
        </h1>
        <p className="text-xs font-mono text-gray-500 mt-1">
          Multi-input PyTorch network evaluating spatial vectors, locality embeddings, and structural attributes with empirical 90% confidence bounds.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Input Form Column (5 Cols) */}
        <div className="lg:col-span-5 bento-card">
          <h2 className="text-xs font-mono font-bold text-gray-900 uppercase tracking-wider mb-4 flex items-center gap-2">
            <Calculator className="w-4 h-4 text-[#4D7C0F]" />
            <span>Property Input Specification</span>
          </h2>

          <form onSubmit={handlePredict} className="space-y-4">
            {/* Locality */}
            <div>
              <label className="block text-xs font-mono text-gray-500 uppercase tracking-wider mb-1.5">
                Micro-Market Locality
              </label>
              <select
                value={locality}
                onChange={(e) => setLocality(e.target.value)}
                className="input-field font-sans"
              >
                {localities.map((l) => (
                  <option key={l.locality_id} value={l.locality_name}>
                    {l.locality_name} ({l.zone} Zone)
                  </option>
                ))}
              </select>
            </div>

            {/* Property Type */}
            <div>
              <label className="block text-xs font-mono text-gray-500 uppercase tracking-wider mb-1.5">
                Asset Category
              </label>
              <div className="grid grid-cols-3 gap-2">
                {['Apartment', 'Villa', 'Land'].map((t) => (
                  <button
                    key={t}
                    type="button"
                    onClick={() => setPropertyType(t)}
                    className={`py-2 px-3 text-center text-xs font-bold rounded-xl transition cursor-pointer font-mono ${
                      propertyType === t
                        ? 'bg-[#B4F469] text-[#070A06] border border-[#A3E635] shadow-xs'
                        : 'bg-white text-gray-600 border border-gray-200 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>

            {/* Area */}
            <div>
              <div className="flex justify-between items-center mb-1.5 font-mono">
                <label className="text-xs text-gray-500 uppercase tracking-wider">Super Built-up Area</label>
                <span className="text-xs font-bold text-[#3F6212]">{area.toLocaleString()} sq.ft</span>
              </div>
              <input
                type="range"
                min="400"
                max="6000"
                step="50"
                value={area}
                onChange={(e) => setArea(Number(e.target.value))}
                className="w-full accent-[#84CC16] cursor-pointer"
              />
              <div className="flex justify-between text-[10px] font-mono text-gray-400 mt-1">
                <span>400 sq.ft</span>
                <span>3,000 sq.ft</span>
                <span>6,000 sq.ft</span>
              </div>
            </div>

            {/* Conditional fields for Apartments and Villas */}
            {propertyType !== 'Land' && (
              <>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-mono text-gray-500 uppercase tracking-wider mb-1">Bedrooms</label>
                    <select
                      value={bedrooms}
                      onChange={(e) => setBedrooms(Number(e.target.value))}
                      className="input-field font-sans"
                    >
                      <option value={1}>1 BHK</option>
                      <option value={2}>2 BHK</option>
                      <option value={3}>3 BHK</option>
                      <option value={4}>4 BHK</option>
                      <option value={5}>5+ BHK</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-gray-500 uppercase tracking-wider mb-1">Bathrooms</label>
                    <select
                      value={bathrooms}
                      onChange={(e) => setBathrooms(Number(e.target.value))}
                      className="input-field font-sans"
                    >
                      <option value={1}>1 Bath</option>
                      <option value={2}>2 Baths</option>
                      <option value={3}>3 Baths</option>
                      <option value={4}>4+ Baths</option>
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-mono text-gray-500 uppercase tracking-wider mb-1">Property Age</label>
                    <select
                      value={age}
                      onChange={(e) => setAge(Number(e.target.value))}
                      className="input-field font-sans"
                    >
                      <option value={0}>Brand New / Ready</option>
                      <option value={2}>1 - 3 Years</option>
                      <option value={5}>3 - 7 Years</option>
                      <option value={10}>7 - 12 Years</option>
                      <option value={18}>12+ Years</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-mono text-gray-500 uppercase tracking-wider mb-1">Floor Level</label>
                    <input
                      type="number"
                      min="0"
                      max="40"
                      value={floor}
                      onChange={(e) => setFloor(Number(e.target.value))}
                      className="input-field font-mono"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-mono text-gray-500 uppercase tracking-wider mb-1.5">Furnishing Finishes</label>
                  <div className="grid grid-cols-3 gap-2">
                    {['Unfurnished', 'Semi-Furnished', 'Fully Furnished'].map((f) => (
                      <button
                        key={f}
                        type="button"
                        onClick={() => setFurnishing(f)}
                        className={`py-1.5 px-2 text-center text-[11px] font-mono rounded-xl border transition cursor-pointer ${
                          furnishing === f
                            ? 'bg-[#B4F469] text-[#070A06] font-bold border-[#A3E635]'
                            : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50'
                        }`}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>
              </>
            )}

            <button
              type="submit"
              disabled={loading}
              className="btn-lime w-full mt-2"
            >
              <Zap className="w-4 h-4 fill-current" />
              <span>{loading ? 'Evaluating Neural Weights...' : 'Run Neural Valuation Model'}</span>
            </button>
          </form>
        </div>

        {/* Prediction Results Display (7 Cols) */}
        <div className="lg:col-span-7 space-y-4">
          {error && (
            <div className="p-3.5 bg-rose-50 border border-rose-200 text-rose-700 rounded-2xl text-xs font-mono">
              {error}
            </div>
          )}

          {prediction && (
            <>
              {/* Primary Valuation Output Box */}
              <div className="bento-card relative overflow-hidden border-[#D9F99D] shadow-sm">
                <div className="flex items-center justify-between border-b border-gray-100 pb-3 mb-4">
                  <div>
                    <span className="text-[11px] font-mono font-bold text-gray-500 uppercase tracking-wider block">
                      Estimated Market Valuation
                    </span>
                    <span className="text-xs font-bold text-[#3F6212]">
                      {prediction.locality} · {prediction.property_type} ({prediction.property_area.toLocaleString()} sq.ft)
                    </span>
                  </div>
                  <span className="badge-lime">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>{prediction.confidence_level} Confidence</span>
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-baseline">
                  <div>
                    <span className="text-4xl sm:text-5xl font-black text-gray-900 tracking-tight font-sans">
                      {formatINR(prediction.estimated_price)}
                    </span>
                    <span className="text-xs font-mono text-gray-500 block mt-1">
                      Gross Value: ₹{prediction.estimated_price.toLocaleString()}
                    </span>
                  </div>
                  <div className="sm:text-right font-mono">
                    <span className="text-2xl sm:text-3xl font-extrabold text-[#3F6212]">
                      ₹{prediction.price_per_sqft.toLocaleString()}
                    </span>
                    <span className="text-xs text-gray-400 block">per sq.ft estimated</span>
                  </div>
                </div>

                {/* Monte Carlo Uncertainty Bounds */}
                <div className="mt-6 p-4 bg-gray-50 rounded-2xl border border-gray-200">
                  <div className="flex justify-between items-center text-xs mb-3 font-mono">
                    <span className="text-gray-900 font-bold flex items-center gap-2">
                      <ShieldCheck className="w-4 h-4 text-[#4D7C0F]" />
                      <span>Empirical Confidence Interval (10th - 90th Percentile)</span>
                    </span>
                    <span className="badge-lime">±{prediction.uncertainty_percent}%</span>
                  </div>
                  <div className="grid grid-cols-2 gap-3 text-xs font-mono">
                    <div className="p-3 bg-white rounded-xl border border-gray-200">
                      <span className="text-[10px] text-gray-400 uppercase block">Lower Prediction Bound</span>
                      <span className="font-bold text-gray-900 text-sm">{formatINR(prediction.lower_bound)}</span>
                    </div>
                    <div className="p-3 bg-white rounded-xl border border-gray-200 text-right">
                      <span className="text-[10px] text-gray-400 uppercase block">Upper Prediction Bound</span>
                      <span className="font-bold text-gray-900 text-sm">{formatINR(prediction.upper_bound)}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Rental Estimate Box */}
              {rental && (
                <div className="bento-card">
                  <div className="flex items-center justify-between border-b border-gray-100 pb-2 mb-3 font-mono">
                    <div className="flex items-center gap-2">
                      <Percent className="w-4 h-4 text-[#4D7C0F]" />
                      <h3 className="text-xs font-bold text-gray-900 uppercase tracking-wider">Rental Income Estimation (Model 4)</h3>
                    </div>
                    <span className="badge-lime">
                      {rental.rental_demand_indicator} Demand
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-xs font-mono">
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                      <span className="text-[10px] text-gray-500 block">Monthly Rent</span>
                      <span className="font-bold text-gray-900 text-base">₹{rental.estimated_monthly_rent.toLocaleString()}</span>
                      <span className="text-[9px] text-gray-400">/month</span>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                      <span className="text-[10px] text-gray-500 block">Annual Cashflow</span>
                      <span className="font-bold text-[#3F6212] text-base">₹{(rental.estimated_annual_rent / 100000).toFixed(2)} L</span>
                      <span className="text-[9px] text-gray-400">/year</span>
                    </div>
                    <div className="p-3 bg-gray-50 rounded-xl border border-gray-200">
                      <span className="text-[10px] text-gray-500 block">Gross Yield</span>
                      <span className="font-bold text-[#3F6212] text-base">{rental.gross_rental_yield_pct}%</span>
                      <span className="text-[9px] text-gray-400">annual</span>
                    </div>
                  </div>
                </div>
              )}

              {/* Contributing Valuation Drivers */}
              <div className="bento-card">
                <h3 className="text-xs font-mono font-bold text-gray-900 uppercase tracking-wider mb-3">
                  Valuation Drivers & Sensitivity Breakdown
                </h3>
                <div className="space-y-2.5">
                  {prediction.contributing_factors.map((f, idx) => (
                    <div key={idx} className="p-3 rounded-xl bg-gray-50 border border-gray-200 flex items-start justify-between text-xs">
                      <div>
                        <span className="font-bold text-gray-900 block">{f.factor}</span>
                        <span className="text-[11px] text-gray-500 mt-0.5">{f.description}</span>
                      </div>
                      <span className="badge-lime whitespace-nowrap ml-3">
                        {f.impact}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Model Verification Footer */}
              <div className="p-3 rounded-xl bg-gray-50 border border-gray-200 flex items-center justify-between text-[11px] text-gray-500 font-mono">
                <span>Architecture: {prediction.model_architecture}</span>
                <span>Registry Version: {prediction.model_version}</span>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
};
