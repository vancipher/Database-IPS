import React, { useState } from 'react';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { SimulationProvider } from './context/SimulationContext';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import ThreatDetection from './pages/ThreatDetection';
import AIAnalysis from './pages/AIAnalysis';
import DefenseActions from './pages/DefenseActions';
import SimulationPanel from './pages/SimulationPanel';
import Settings from './pages/Settings';
import ProjectManual from './pages/ProjectManual';
import SecurityLab from './pages/SecurityLab';

const AppContent = () => {
  const { isDark, isPink } = useTheme();
  const [activeTab, setActiveTab] = useState('dashboard');

  const tabs = [
    { id: 'dashboard', labelKey: 'dashboard' },
    { id: 'projectManual', labelKey: 'projectManual' },
    { id: 'securityLab', labelKey: 'securityLab' },
    { id: 'threatDetection', labelKey: 'threatDetection' },
    { id: 'aiAnalysis', labelKey: 'aiAnalysis' },
    { id: 'defenseActions', labelKey: 'defenseActions' },
    { id: 'simulation', labelKey: 'simulation' },
    { id: 'settings', labelKey: 'settings' },
  ];

  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard':
        return (
          <Dashboard
            onOpenManual={() => setActiveTab('projectManual')}
            onOpenLab={() => setActiveTab('securityLab')}
          />
        );
      case 'projectManual':
        return <ProjectManual onOpenLab={() => setActiveTab('securityLab')} />;
      case 'securityLab':
        return <SecurityLab />;
      case 'threatDetection':
        return <ThreatDetection />;
      case 'aiAnalysis':
        return <AIAnalysis />;
      case 'defenseActions':
        return <DefenseActions />;
      case 'simulation':
        return <SimulationPanel />;
      case 'settings':
        return <Settings />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${isPink ? 'bg-gradient-to-br from-rose-50 via-pink-50 to-rose-100 text-rose-900' : isDark ? 'bg-dark-bg text-white' : 'bg-slate-50 text-slate-900'}`}>
      <Header tabs={tabs} activeTab={activeTab} setActiveTab={setActiveTab} />
      <main className="container mx-auto px-4 py-8">
        {renderPage()}
      </main>
    </div>
  );
};

function App() {
  return (
    <ThemeProvider>
      <SimulationProvider>
        <AppContent />
      </SimulationProvider>
    </ThemeProvider>
  );
}

export default App;
