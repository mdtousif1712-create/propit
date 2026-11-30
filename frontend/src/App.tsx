import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { MainLayout } from './layouts/MainLayout';
import { DashboardPage } from './pages/DashboardPage';
import { MarketExplorerPage } from './pages/MarketExplorerPage';
import { LocalityExplorerPage } from './pages/LocalityExplorerPage';
import { PricePredictorPage } from './pages/PricePredictorPage';
import { ForecastingPage } from './pages/ForecastingPage';
import { ComparisonPage } from './pages/ComparisonPage';
import { InvestmentPage } from './pages/InvestmentPage';
import { InfrastructurePage } from './pages/InfrastructurePage';
import { HistoricalPage } from './pages/HistoricalPage';
import { ModelPerformancePage } from './pages/ModelPerformancePage';

export const App: React.FC = () => {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<MainLayout />}>
          <Route index element={<DashboardPage />} />
          <Route path="explorer" element={<MarketExplorerPage />} />
          <Route path="locality" element={<LocalityExplorerPage />} />
          <Route path="predict" element={<PricePredictorPage />} />
          <Route path="forecast" element={<ForecastingPage />} />
          <Route path="compare" element={<ComparisonPage />} />
          <Route path="investment" element={<InvestmentPage />} />
          <Route path="infrastructure" element={<InfrastructurePage />} />
          <Route path="historical" element={<HistoricalPage />} />
          <Route path="models" element={<ModelPerformancePage />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
};

export default App;
