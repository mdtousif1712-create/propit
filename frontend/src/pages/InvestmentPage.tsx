import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Award,
  TrendingUp,
  Percent,
  Wallet,
  Info,
  Sparkles,
  ChevronRight,
  Zap,
  Flame
} from 'lucide-react';
import { api } from '../services/api';
import { InvestmentRankingItem } from '../types';

export const InvestmentPage: React.FC = () => {
  const [strategy, setStrategy] = useState<string>('capital_appreciation');
  const [rankings, setRankings] = useState<InvestmentRankingItem[]>([]);
  const [strategyInfo, setStrategyInfo] = useState<{ desc: string; method: string }>({
    desc: '',
    method: ''
  });
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    api.getInvestmentRankings(strategy)
      .then((res) => {
        setRankings(res.rankings || []);
        setStrategyInfo({
          desc: res.strategy_description,
          method: res.scoring_methodology
        });
      })
      .catch((err) => console.error('Failed to load rankings:', err))
      .finally(() => setLoading(false));
  }, [strategy]);

  const STRATEGIES = [
    {
      id: 'capital_appreciation',
      title: 'Capital Alpha',
      subtitle: 'Long-term price appreciation',
      icon: TrendingUp,
    },
    {
      id: 'rental_yield',
      title: 'Cashflow Yield',
      subtitle: 'Maximum tenant gross yields',
      icon: Percent,
    },
    {
      id: 'affordable',
      title: 'Affordable Entry',
      subtitle: 'High-upside low entry rate',
      icon: Wallet,
    },
    {
      id: 'balanced',
      title: 'Balanced Horizon',
      subtitle: 'Institutional wealth stability',
      icon: Award,
    }
  ];

  return (
    <div className="space-y-6">
      {/* Title */}
      <div>
        <div className="flex flex-wrap items-center gap-2 mb-2 font-mono">
          <span className="badge-lime">
            AI Investment Intelligence
          </span>
          <span className="text-xs text-gray-500">Quantitative Ranking & Strategic Scoring</span>
        </div>
        <h1 className="text-3xl font-black text-gray-900 tracking-tight">
          Bengaluru <span className="text-[#4D7C0F]">Alpha Investment Corridors</span>
        </h1>
        <p className="text-xs font-mono text-gray-500 mt-1">
          Ranked micro-markets evaluated against mathematical scoring criteria, PyTorch forecast trajectories, and rental demand.
        </p>
      </div>

      {/* Strategy Switcher Pills */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {STRATEGIES.map((s) => {
          const Icon = s.icon;
          const isActive = strategy === s.id;
          return (
            <button
              key={s.id}
              onClick={() => setStrategy(s.id)}
              className={`p-4 rounded-2xl border text-left transition-all duration-200 cursor-pointer flex items-start justify-between font-mono ${
                isActive
                  ? 'bg-[#B4F469] text-[#070A06] border-[#A3E635] shadow-xs'
                  : 'bg-white border-gray-200 text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}
            >
              <div>
                <span className={`text-xs font-bold block uppercase tracking-wider ${isActive ? 'text-[#070A06]' : 'text-gray-900'}`}>
                  {s.title}
                </span>
                <span className={`text-[11px] mt-1 block font-sans ${isActive ? 'text-[#1E2B1A] font-medium' : 'text-gray-500'}`}>
                  {s.subtitle}
                </span>
              </div>
              <div className={`p-2 rounded-xl border ${
                isActive ? 'bg-[#070A06] text-[#B4F469] border-[#070A06]' : 'bg-gray-50 text-[#4D7C0F] border-gray-200'
              }`}>
                <Icon className="w-4 h-4" />
              </div>
            </button>
          );
        })}
      </div>

      {/* Strategy Description Banner */}
      <div className="bento-card flex items-start gap-3.5 text-xs font-mono">
        <div className="p-2 rounded-xl bg-[#F4F9EE] text-[#4D7C0F] border border-[#D9F99D] shrink-0">
          <Info className="w-4 h-4" />
        </div>
        <div>
          <span className="font-bold text-gray-900 uppercase tracking-wider block mb-1">Strategy Thesis & Quantitative Model</span>
          <p className="text-gray-600 font-sans leading-relaxed">{strategyInfo.desc}</p>
          <p className="text-[11px] text-gray-400 mt-1.5">{strategyInfo.method}</p>
        </div>
      </div>

      {/* Ranked Localities List */}
      <div className="space-y-3">
        {rankings.map((item) => (
          <div
            key={item.locality_id}
            className="bento-card hover:border-[#B4F469] flex flex-col md:flex-row md:items-center justify-between gap-4 group"
          >
            {/* Left: Rank & Title */}
            <div className="flex items-start gap-4">
              <div className="w-9 h-9 rounded-xl bg-gray-50 border border-gray-200 group-hover:border-[#B4F469] flex items-center justify-center font-mono font-black text-sm text-[#3F6212] shrink-0 shadow-xs">
                #{item.rank}
              </div>
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-base font-black text-gray-900 tracking-tight">{item.locality_name}</h3>
                  <span className="text-[10px] font-mono uppercase font-bold px-2 py-0.5 rounded-full bg-gray-100 text-gray-700 border border-gray-200">
                    {item.zone} Zone
                  </span>
                  <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full font-bold border ${
                    item.risk_category === 'Low'
                      ? 'bg-[#ECFCCB] text-[#3F6212] border-[#BEF264]'
                      : 'bg-amber-50 text-amber-700 border-amber-200'
                  }`}>
                    {item.risk_category} Risk
                  </span>
                </div>
                <p className="text-xs text-[#3F6212] font-semibold mb-2">{item.strategy_recommendation}</p>

                {/* Catalysts pills */}
                <div className="flex flex-wrap gap-1.5 font-mono">
                  {item.key_catalysts.map((cat, i) => (
                    <span
                      key={i}
                      className="text-[10px] px-2.5 py-0.5 rounded-md bg-gray-50 text-gray-600 border border-gray-200 flex items-center gap-1"
                    >
                      <Sparkles className="w-2.5 h-2.5 text-[#4D7C0F]" />
                      <span>{cat}</span>
                    </span>
                  ))}
                </div>
              </div>
            </div>

            {/* Right: Key Quantitative Metrics & Action */}
            <div className="flex items-center gap-6 self-end md:self-center font-mono">
              <div className="text-right">
                <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Strategy Score</span>
                <span className="text-2xl font-black text-gray-900">{item.score}</span>
              </div>

              <div className="text-right border-l border-gray-200 pl-5">
                <span className="text-[10px] text-gray-400 uppercase tracking-wider block">Base Rate</span>
                <span className="text-sm font-bold text-[#3F6212]">₹{item.base_price_sqft.toLocaleString()}</span>
                <span className="text-[10px] text-gray-500 block">{item.rental_yield}% Yield</span>
              </div>

              <button
                onClick={() => navigate(`/locality?id=${item.locality_id}`)}
                className="p-3 rounded-xl bg-gray-50 hover:bg-[#B4F469] text-gray-600 hover:text-[#070A06] border border-gray-200 hover:border-[#A3E635] transition cursor-pointer"
                title="View Corridor Intelligence"
              >
                <ChevronRight className="w-4 h-4 stroke-[2.5]" />
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
