import { Routes, Route, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import LoginRegister from './pages/LoginRegister';
import AnalyticsDashboard from './pages/AnalyticsDashboard';
import MyCampaigns from './pages/MyCampaigns';
import CampaignDetails from './pages/CampaignDetails';
import CampaignGenerator from './pages/CampaignGenerator';
import ABTesting from './pages/ABTesting';
import BrandVault from './pages/BrandVault';
import AppLayout from './components/layout/AppLayout';
import { ThemeProvider } from './context/ThemeContext';

function App() {
  const [isAuthenticated, setIsAuthenticated] = useState(!!localStorage.getItem('token'));

  useEffect(() => {
    const handleStorageChange = () => {
      setIsAuthenticated(!!localStorage.getItem('token'));
    };
    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  return (
    <ThemeProvider>
      <Routes>
        <Route path="/" element={!isAuthenticated ? <LoginRegister setAuth={setIsAuthenticated} /> : <Navigate to="/dashboard" />} />
        
        {isAuthenticated && (
          <Route element={<AppLayout />}>
            <Route path="/dashboard" element={<AnalyticsDashboard />} />
            <Route path="/campaigns" element={<MyCampaigns />} />
            <Route path="/campaigns/:id" element={<CampaignDetails />} />
            <Route path="/generate" element={<CampaignGenerator />} />
            <Route path="/ab-test" element={<ABTesting />} />
            <Route path="/vault" element={<BrandVault />} />
          </Route>
        )}
        
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </ThemeProvider>
  );
}

export default App;
