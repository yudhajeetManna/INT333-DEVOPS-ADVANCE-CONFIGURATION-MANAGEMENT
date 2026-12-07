import React, { useState } from 'react';
import { AppProvider, useApp } from './context/AppContext';
import { Sidebar } from './components/layout/Sidebar';
import { Header } from './components/layout/Header';
import { ConnectionBanner } from './components/layout/ConnectionBanner';
import { RecoveryModal } from './components/common/RecoveryModal';

// Views
import { OverviewView } from './components/views/OverviewView';
import { InfrastructureView } from './components/views/InfrastructureView';
import { ServiceHealthView } from './components/views/ServiceHealthView';
import { IncidentManagementView } from './components/views/IncidentManagementView';
import { AutomatedRecoveryView } from './components/views/AutomatedRecoveryView';
import { ConfigurationManagementView } from './components/views/ConfigurationManagementView';
import { AuditLogsView } from './components/views/AuditLogsView';
import { ArchitectureView } from './components/views/ArchitectureView';
import { SettingsView } from './components/views/SettingsView';

const DashboardContent = () => {
  const { activeTab, toasts } = useApp();
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isRecoveryModalOpen, setIsRecoveryModalOpen] = useState(false);

  const renderActiveView = () => {
    switch (activeTab) {
      case 'overview':
        return <OverviewView onOpenRecoveryModal={() => setIsRecoveryModalOpen(true)} />;
      case 'infrastructure':
        return <InfrastructureView />;
      case 'services':
        return <ServiceHealthView />;
      case 'incidents':
        return <IncidentManagementView onOpenRecoveryModal={() => setIsRecoveryModalOpen(true)} />;
      case 'recovery':
        return <AutomatedRecoveryView onOpenRecoveryModal={() => setIsRecoveryModalOpen(true)} />;
      case 'configuration':
        return <ConfigurationManagementView />;
      case 'audit':
        return <AuditLogsView />;
      case 'architecture':
        return <ArchitectureView />;
      case 'settings':
        return <SettingsView />;
      default:
        return <OverviewView onOpenRecoveryModal={() => setIsRecoveryModalOpen(true)} />;
    }
  };

  return (
    <div className="min-h-screen bg-navy-950 text-slate-100 flex flex-col font-sans relative tech-grid-pattern selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Background ambient radial lights */}
      <div className="fixed top-0 left-1/3 w-[600px] h-[600px] bg-blue-600/5 rounded-full blur-[140px] pointer-events-none -z-10" />
      <div className="fixed bottom-0 right-1/4 w-[500px] h-[500px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none -z-10" />

      {/* Sidebar navigation */}
      <Sidebar isMobileOpen={isMobileOpen} setIsMobileOpen={setIsMobileOpen} />

      {/* Main Content Area */}
      <div className="lg:pl-72 flex flex-col flex-1 min-w-0">
        {/* Header */}
        <Header
          onOpenMobileSidebar={() => setIsMobileOpen(true)}
          onOpenRecoveryModal={() => setIsRecoveryModalOpen(true)}
        />

        {/* Connection status warning / notice banner */}
        <ConnectionBanner />

        {/* Page Content */}
        <main className="flex-1 p-6 max-w-7xl w-full mx-auto animate-fade-in space-y-6">
          {renderActiveView()}
        </main>

        {/* Footer */}
        <footer className="border-t border-charcoal-800/80 px-6 py-4 text-xs font-mono text-slate-500 flex flex-col sm:flex-row items-center justify-between gap-2 bg-navy-950/80 backdrop-blur-md">
          <div className="flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-cyan-400 shadow-glow-cyan" />
            <span>DRIFTRECOVER &bull; Configuration-Aware Linux Incident Remediation & Verification</span>
          </div>
          <div className="text-slate-400">
            Nagios Core 4.5.14 &bull; Puppet &bull; Ansible &bull; Nginx 8080 &bull; Flask &bull; SQLite
          </div>
        </footer>
      </div>

      {/* Global Remediation Modal */}
      <RecoveryModal
        isOpen={isRecoveryModalOpen}
        onClose={() => setIsRecoveryModalOpen(false)}
      />

      {/* Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-50 space-y-2 max-w-sm pointer-events-none">
        {toasts.map((toast) => (
          <div
            key={toast.id}
            className={`p-3.5 rounded-xl border shadow-2xl text-xs font-mono pointer-events-auto transition-all backdrop-blur-xl ${
              toast.type === 'success'
                ? 'bg-emerald-950/90 border-emerald-500/60 text-emerald-200 shadow-glow-green'
                : toast.type === 'error'
                ? 'bg-rose-950/90 border-rose-500/60 text-rose-200 shadow-glow-red'
                : 'bg-charcoal-900/90 border-cyan-500/60 text-cyan-200 shadow-glow-cyan'
            }`}
          >
            {toast.message}
          </div>
        ))}
      </div>
    </div>
  );
};

export function App() {
  return (
    <AppProvider>
      <DashboardContent />
    </AppProvider>
  );
}

export default App;
