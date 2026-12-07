import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import { apiClient } from '../api/client';
import {
  DEMO_METRICS,
  DEMO_SERVICES,
  DEMO_INCIDENTS,
  DEMO_RECOVERY_STEPS,
  DEMO_RECOVERY_LOGS,
  DEMO_PUPPET_STATUS,
  DEMO_AUDIT_LOGS,
} from '../api/demoData';

const AppContext = createContext();

export const AppProvider = ({ children }) => {
  const [activeTab, setActiveTab] = useState('overview');
  const [backendUrl, setBackendUrlState] = useState(apiClient.getBaseUrl());
  const [apiKey, setApiKeyState] = useState(apiClient.getApiKey());
  const [nagiosUrl, setNagiosUrl] = useState(
    localStorage.getItem('driftrecover_nagios_url') || import.meta.env.VITE_NAGIOS_URL || 'http://127.0.0.1/nagios'
  );
  const [pollInterval, setPollInterval] = useState(
    Number(localStorage.getItem('driftrecover_poll_interval') || 5000)
  );

  // Default demo mode from localStorage or true
  const [isDemoMode, setIsDemoMode] = useState(() => {
    const saved = localStorage.getItem('driftrecover_demo_mode');
    return saved !== null ? saved === 'true' : true;
  });

  const [connectionStatus, setConnectionStatus] = useState('checking'); // 'checking' | 'connected' | 'disconnected'
  const [lastCheckError, setLastError] = useState(null);
  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [isLoading, setIsLoading] = useState(false);

  // Real or demo state data
  const [statusData, setStatusData] = useState(DEMO_METRICS);
  const [servicesData, setServicesData] = useState(DEMO_SERVICES);
  const [incidentsData, setIncidentsData] = useState(DEMO_INCIDENTS);
  const [recoveryLogsData, setRecoveryLogsData] = useState({
    logs: DEMO_RECOVERY_LOGS,
    steps: DEMO_RECOVERY_STEPS,
  });
  const [puppetData, setPuppetData] = useState(DEMO_PUPPET_STATUS);
  const [auditLogsData, setAuditLogsData] = useState(DEMO_AUDIT_LOGS);

  // Toast notifications
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = 'info', duration = 4000) => {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, duration);
  };

  const setBackendUrl = (url) => {
    apiClient.setBaseUrl(url);
    setBackendUrlState(url);
  };

  const setApiKey = (key) => {
    apiClient.setApiKey(key);
    setApiKeyState(key);
  };

  const handleSetNagiosUrl = (url) => {
    localStorage.setItem('driftrecover_nagios_url', url);
    setNagiosUrl(url);
  };

  const handleSetPollInterval = (val) => {
    localStorage.setItem('driftrecover_poll_interval', val);
    setPollInterval(val);
  };

  const handleSetDemoMode = (val) => {
    localStorage.setItem('driftrecover_demo_mode', val);
    setIsDemoMode(val);
    if (val) {
      addToast('Switched to Demonstration Data Mode (Simulated Infrastructure)', 'info');
    } else {
      addToast('Switched to Live Ubuntu VMware Integration Mode', 'info');
    }
  };

  // Check health and fetch all data
  const fetchData = useCallback(async (silent = false) => {
    if (!silent) setIsLoading(true);

    if (isDemoMode) {
      // In demo mode, load demo datasets
      setStatusData({ ...DEMO_METRICS, isDemo: true, lastCheckTimestamp: new Date().toISOString() });
      setServicesData(DEMO_SERVICES);
      setIncidentsData(DEMO_INCIDENTS);
      setRecoveryLogsData({ logs: DEMO_RECOVERY_LOGS, steps: DEMO_RECOVERY_STEPS, isDemo: true });
      setPuppetData({ ...DEMO_PUPPET_STATUS, isDemo: true });
      setAuditLogsData(DEMO_AUDIT_LOGS);
      setConnectionStatus('disconnected'); // Live backend is detached in demo mode
      setLastError(null);
      setLastUpdated(new Date());
      if (!silent) setIsLoading(false);
      return;
    }

    try {
      // Probe health first
      await apiClient.checkHealth();
      setConnectionStatus('connected');
      setLastError(null);

      // Fetch live data from backend endpoints
      const [statusRes, incidentsRes, logsRes, puppetRes] = await Promise.allSettled([
        apiClient.getStatus(false),
        apiClient.getIncidents(false),
        apiClient.getRecoveryLogs(false),
        apiClient.getPuppetStatus(false),
      ]);

      if (statusRes.status === 'fulfilled') {
        setStatusData(statusRes.value);
        if (statusRes.value.services) {
          setServicesData(statusRes.value.services);
        }
      }

      if (incidentsRes.status === 'fulfilled') {
        const incs = incidentsRes.value.incidents || incidentsRes.value;
        if (Array.isArray(incs)) {
          setIncidentsData(incs);
          setAuditLogsData(incs);
        }
      }

      if (logsRes.status === 'fulfilled') {
        setRecoveryLogsData(logsRes.value);
      }

      if (puppetRes.status === 'fulfilled') {
        setPuppetData(puppetRes.value);
      }

      setLastUpdated(new Date());
    } catch (err) {
      setConnectionStatus('disconnected');
      setLastError(err.message || 'Could not connect to Ubuntu Flask backend');
      console.warn('Backend unavailable, showing disconnected state:', err.message);
    } finally {
      if (!silent) setIsLoading(false);
    }
  }, [isDemoMode]);

  // Polling effect
  useEffect(() => {
    fetchData();
    const interval = setInterval(() => {
      fetchData(true);
    }, pollInterval);

    return () => clearInterval(interval);
  }, [fetchData, pollInterval]);

  // Trigger automated recovery for Nginx
  const triggerRestartNginx = async (token = apiKey) => {
    if (isDemoMode) {
      // Simulate recovery in Demo Mode
      addToast('Simulating approved Nginx recovery workflow...', 'info');
      await new Promise((r) => setTimeout(r, 1200));

      const newIncident = {
        id: `INC-${Date.now().toString().slice(-6)}`,
        incidentType: "NGINX_DOWN",
        detectedAt: new Date().toISOString().replace('T', ' ').slice(0, 19),
        affectedService: "nginx:8080",
        severity: "CRITICAL",
        nagiosState: "HARD CRITICAL",
        recoveryAction: "RESTART_NGINX",
        recoveryStatus: "SUCCESS",
        verificationStatus: "PASSED",
        resolvedAt: new Date(Date.now() + 4000).toISOString().replace('T', ' ').slice(0, 19),
        durationSeconds: 3.9,
        details: "Manual recovery triggered via Dashboard. Ansible playbook recover_nginx.yml executed. HTTP check verified 200 OK.",
      };

      setIncidentsData((prev) => [newIncident, ...prev]);
      setAuditLogsData((prev) => [newIncident, ...prev]);
      setStatusData((prev) => ({
        ...prev,
        nginxStatus: "UP",
        nagiosState: "OK",
        successfulRecoveries: prev.successfulRecoveries + 1,
      }));

      addToast('Recovery playbook completed successfully! Nginx verified on port 8080.', 'success');
      return {
        success: true,
        message: 'Nginx recovery playbook executed successfully and verified via HTTP probe (Demo Simulation)',
        verification: { status: 'PASSED', code: 200, latency: '3.1ms' },
      };
    }

    try {
      addToast('Dispatching authorized recovery request to Ubuntu backend...', 'info');
      const result = await apiClient.restartNginx(token);
      addToast('Ansible playbook executed! HTTP check verified OK.', 'success');
      await fetchData(true);
      return result;
    } catch (err) {
      addToast(`Recovery failed: ${err.message}`, 'error');
      throw err;
    }
  };

  return (
    <AppContext.Provider
      value={{
        activeTab,
        setActiveTab,
        backendUrl,
        setBackendUrl,
        apiKey,
        setApiKey,
        nagiosUrl,
        setNagiosUrl: handleSetNagiosUrl,
        pollInterval,
        setPollInterval: handleSetPollInterval,
        isDemoMode,
        setIsDemoMode: handleSetDemoMode,
        connectionStatus,
        lastCheckError,
        lastUpdated,
        isLoading,
        refreshData: fetchData,
        statusData,
        servicesData,
        incidentsData,
        recoveryLogsData,
        puppetData,
        auditLogsData,
        triggerRestartNginx,
        toasts,
        addToast,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};
