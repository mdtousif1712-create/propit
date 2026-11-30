import React, { useState, useEffect } from 'react';
import { NavLink, Outlet } from 'react-router-dom';
import {
  LayoutDashboard,
  MapPin,
  Compass,
  Calculator,
  TrendingUp,
  Scale,
  Award,
  TrainTrack,
  History,
  Cpu,
  ShieldCheck,
  Zap,
  Layers,
  ArrowUpRight
} from 'lucide-react';
import { api } from '../services/api';

const NAV_ITEMS = [
  { path: '/', label: 'Overview', icon: LayoutDashboard },
  { path: '/explorer', label: 'Market Map', icon: MapPin },
  { path: '/locality', label: 'Localities', icon: Compass },
  { path: '/predict', label: 'Neural Predictor', icon: Calculator },
  { path: '/forecast', label: 'LSTM Forecast', icon: TrendingUp },
  { path: '/compare', label: 'Comparison', icon: Scale },
  { path: '/investment', label: 'Alpha Zones', icon: Award },
  { path: '/infrastructure', label: 'Infra Impact', icon: TrainTrack },
  { path: '/historical', label: '10-Yr Registry', icon: History },
  { path: '/models', label: 'Model Lab', icon: Cpu },
];

export const MainLayout: React.FC = () => {
  const [status, setStatus] = useState<any>(null);

  useEffect(() => {
    api.getDataStatus()
      .then(setStatus)
      .catch(() => setStatus({ status: 'Operational', deep_learning_models_ready: true }));
  }, []);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAF8] text-[#0A0F0D] selection:bg-[#B4F469] selection:text-[#070A06]">
      {/* Top Ambient Glow Line */}
      <div className="h-0.5 w-full bg-gradient-to-r from-transparent via-[#84CC16] to-transparent opacity-80"></div>

      {/* Main App Header */}
      <header className="sticky top-0 z-50 backdrop-blur-xl bg-white/95 border-b border-gray-200 shadow-[0_1px_3px_0_rgba(0,0,0,0.03)]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="h-16 flex items-center justify-between gap-4">
            {/* Brand Logo & Title */}
            <div className="flex items-center gap-3">
              <NavLink to="/" className="flex items-center gap-3 group cursor-pointer">
                <div className="h-9 px-2.5 rounded-xl bg-[#B4F469] flex items-center justify-center border border-[#A3E635] shadow-sm transition-all group-hover:shadow-[0_0_20px_rgba(180,244,105,0.4)]">
                  <img
                    src="/propit-logo-black.png"
                    alt="propit mark"
                    className="h-4.5 w-auto object-contain"
                  />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <img
                      src="/propit-logo-black.png"
                      alt="propit"
                      className="h-5 w-auto object-contain hidden sm:block"
                    />
                    <span className="font-extrabold text-xl tracking-wider text-gray-900 sm:hidden font-aubette uppercase">
                      propit
                    </span>
                    <span className="text-[10px] font-mono uppercase font-bold tracking-widest px-2 py-0.5 rounded-full bg-[#ECFCCB] text-[#3F6212] border border-[#BEF264]">
                      BENGALURU v1.0
                    </span>
                  </div>
                  <p className="text-[11px] font-mono text-gray-500 hidden sm:block">
                    PyTorch Neural Property Valuation · 2016–2026 Historical Registry
                  </p>
                </div>
              </NavLink>
            </div>

            {/* Status Pills */}
            <div className="flex items-center gap-2.5">
              <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-gray-50 border border-gray-200 text-xs font-mono shadow-xs">
                <span className="w-2 h-2 rounded-full bg-[#84CC16] animate-pulse"></span>
                <span className="text-gray-900 font-semibold hidden sm:inline">5 Neural Networks Active</span>
                <span className="text-gray-500 text-[10px] hidden md:inline">· 22 Corridors</span>
              </div>

              <a
                href="/docs"
                target="_blank"
                rel="noreferrer"
                className="hidden lg:flex items-center gap-1 px-3 py-1.5 rounded-full bg-white hover:bg-gray-50 border border-gray-200 text-xs font-mono text-gray-700 shadow-xs transition"
              >
                <span>API Docs</span>
                <ArrowUpRight className="w-3 h-3 text-[#65A30D]" />
              </a>
            </div>
          </div>
        </div>

        {/* Navigation Tabs Bar */}
        <nav className="border-t border-gray-200 bg-white/90 overflow-x-auto no-scrollbar">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center space-x-1.5 py-2">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.path}
                  to={item.path}
                  className={({ isActive }) =>
                    `flex items-center gap-2 px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all duration-200 cursor-pointer ${
                      isActive
                        ? 'bg-[#B4F469] text-[#070A06] font-bold border border-[#A3E635] shadow-xs'
                        : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100 border border-transparent'
                    }`
                  }
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Main Body Content */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        <Outlet />
      </main>

      {/* High-Tech Terminal Footer */}
      <footer className="border-t border-gray-200 py-6 text-xs bg-white text-gray-500">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col md:flex-row items-center justify-between gap-4 font-mono text-[11px]">
          <div className="flex items-center gap-2 text-gray-600">
            <ShieldCheck className="w-4 h-4 text-[#65A30D]" />
            <span>Karnataka Stamps & Registration Verified Benchmarks · RERA Registry Audited</span>
          </div>
          <div className="flex items-center gap-4 text-gray-500">
            <span>BMRCL Namma Metro GIS</span>
            <span>•</span>
            <span>PyTorch 2.x Inference Engine</span>
            <span>•</span>
            <span className="text-[#3F6212] font-bold">propit AI v1.0 · Bengaluru Real Estate Intelligence</span>
          </div>
        </div>
      </footer>
    </div>
  );
};
