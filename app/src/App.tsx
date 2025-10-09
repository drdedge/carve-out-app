import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useData } from './hooks/useData';
import Layout from './components/Layout';
import HistoricOverview from './pages/HistoricOverview';
import CurrentState from './pages/CurrentState';
import CompanyDeepDive from './pages/CompanyDeepDive';
import './App.css';

function App() {
  const { metadata, signals, summaries, profiles, financials, loading, error } = useData();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
          <p className="mt-4 text-gray-600">Loading dashboard data...</p>
        </div>
      </div>
    );
  }

  if (error || !metadata || !signals || !summaries || !profiles || !financials) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center max-w-md">
          <div className="text-red-600 text-5xl mb-4">⚠</div>
          <h1 className="text-2xl font-bold text-gray-900 mb-2">Error Loading Data</h1>
          <p className="text-gray-600">{error || 'Failed to load dashboard data'}</p>
          <p className="text-sm text-gray-500 mt-4">
            Make sure data files are generated in /public/data/
          </p>
        </div>
      </div>
    );
  }

  return (
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <Routes>
        <Route path="/" element={<Layout metadata={metadata} />}>
          <Route index element={<Navigate to="/historic" replace />} />
          <Route
            path="historic"
            element={<HistoricOverview metadata={metadata} signals={signals} summaries={summaries} />}
          />
          <Route
            path="current"
            element={<CurrentState metadata={metadata} signals={signals} />}
          />
          <Route
            path="company"
            element={<CompanyDeepDive metadata={metadata} signals={signals} profiles={profiles} financials={financials} />}
          />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
