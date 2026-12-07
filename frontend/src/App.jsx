import React, { useState, useEffect } from 'react';
import Sidebar from './components/layout/Sidebar';
import Header from './components/layout/Header';
import DashboardPage from './pages/DashboardPage';
import LearningPage from './pages/LearningPage';
import ProjectsPage from './pages/ProjectsPage';
import GrowthPage from './pages/GrowthPage';
import BusinessPage from './pages/BusinessPage';
import AIMentorPage from './pages/AIMentorPage';
import SettingsPage from './pages/SettingsPage';
import { systemService } from './services/api';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [systemHealth, setSystemHealth] = useState(null);
  const [isConnecting, setIsConnecting] = useState(true);

  const checkHealth = async () => {
    try {
      const data = await systemService.getHealth();
      setSystemHealth(data);
      setIsConnecting(false);
    } catch (err) {
      console.warn("Backend not reachable yet", err);
      setSystemHealth({
        status: 'disconnected',
        database_connected: false,
        offline_mode: true
      });
      setIsConnecting(false);
    }
  };

  useEffect(() => {
    checkHealth();
    // Periodically ping health every 30 seconds
    const interval = setInterval(checkHealth, 30000);
    return () => clearInterval(interval);
  }, []);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <DashboardPage systemHealth={systemHealth} setActiveTab={setActiveTab} />;
      case 'learning':
        return <LearningPage />;
      case 'projects':
        return <ProjectsPage />;
      case 'growth':
        return <GrowthPage />;
      case 'business':
        return <BusinessPage />;
      case 'ai-mentor':
        return <AIMentorPage systemHealth={systemHealth} />;
      case 'settings':
        return <SettingsPage systemHealth={systemHealth} refreshHealth={checkHealth} />;
      default:
        return <DashboardPage systemHealth={systemHealth} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="flex h-screen bg-founder-50 dark:bg-founder-950 overflow-hidden font-sans">
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
      
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header systemHealth={systemHealth} isConnecting={isConnecting} />
        
        <main className="flex-1 overflow-y-auto">
          {renderContent()}
        </main>
      </div>
    </div>
  );
}

