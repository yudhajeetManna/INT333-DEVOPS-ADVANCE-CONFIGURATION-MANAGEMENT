import {
  DEMO_METRICS,
  DEMO_AVAILABILITY_CHART,
  DEMO_INCIDENT_TIMELINE,
  DEMO_SERVICES,
  DEMO_INCIDENTS,
  DEMO_RECOVERY_STEPS,
  DEMO_RECOVERY_LOGS,
  DEMO_PUPPET_STATUS,
  DEMO_AUDIT_LOGS,
} from './demoData';

/**
 * DRIFTRECOVER API Client
 * Interacts with Flask REST API running on the Ubuntu VM.
 * Supports configurable base URL, authentication headers, and explicit demo data fallback.
 */

class ApiClient {
  constructor() {
    this.baseUrl = localStorage.getItem('driftrecover_api_url') || import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:5000';
    this.apiKey = localStorage.getItem('driftrecover_api_key') || '';
    this.timeoutMs = 4000;
  }

  setBaseUrl(url) {
    this.baseUrl = url.replace(/\/+$/, '');
    localStorage.setItem('driftrecover_api_url', this.baseUrl);
  }

  setApiKey(key) {
    this.apiKey = key;
    localStorage.setItem('driftrecover_api_key', this.apiKey);
  }

  getBaseUrl() {
    return this.baseUrl;
  }

  getApiKey() {
    return this.apiKey;
  }

  async _fetchWithTimeout(endpoint, options = {}) {
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), this.timeoutMs);

    const headers = {
      'Content-Type': 'application/json',
      ...(this.apiKey ? { 'Authorization': `Bearer ${this.apiKey}` } : {}),
      ...(options.headers || {}),
    };

    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        ...options,
        headers,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const errorBody = await response.json().catch(() => ({}));
        throw new Error(errorBody.message || `HTTP ${response.status}: ${response.statusText}`);
      }

      return await response.json();
    } catch (err) {
      clearTimeout(timeoutId);
      if (err.name === 'AbortError') {
        throw new Error(`Request timed out after ${this.timeoutMs / 1000}s. Check VMware Ubuntu network & IP.`);
      }
      throw err;
    }
  }

  // Probe backend availability
  async checkHealth() {
    return this._fetchWithTimeout('/api/health', { method: 'GET' });
  }

  // Get full monitoring and service status
  async getStatus(isDemo = false) {
    if (isDemo) {
      return { ...DEMO_METRICS, isDemo: true };
    }
    try {
      const data = await this._fetchWithTimeout('/api/status', { method: 'GET' });
      return { ...data, isDemo: false };
    } catch (err) {
      console.warn('API getStatus failed:', err.message);
      throw err;
    }
  }

  // Get incidents from SQLite
  async getIncidents(isDemo = false) {
    if (isDemo) {
      return { incidents: DEMO_INCIDENTS, isDemo: true };
    }
    try {
      const data = await this._fetchWithTimeout('/api/incidents', { method: 'GET' });
      return { incidents: data.incidents || data, isDemo: false };
    } catch (err) {
      console.warn('API getIncidents failed:', err.message);
      throw err;
    }
  }

  // Get recovery logs
  async getRecoveryLogs(isDemo = false) {
    if (isDemo) {
      return { logs: DEMO_RECOVERY_LOGS, steps: DEMO_RECOVERY_STEPS, isDemo: true };
    }
    try {
      const data = await this._fetchWithTimeout('/api/recovery-logs', { method: 'GET' });
      return { ...data, isDemo: false };
    } catch (err) {
      console.warn('API getRecoveryLogs failed:', err.message);
      throw err;
    }
  }

  // Get Puppet configuration status
  async getPuppetStatus(isDemo = false) {
    if (isDemo) {
      return { ...DEMO_PUPPET_STATUS, isDemo: true };
    }
    try {
      const data = await this._fetchWithTimeout('/api/puppet-status', { method: 'GET' });
      return { ...data, isDemo: false };
    } catch (err) {
      console.warn('API getPuppetStatus failed:', err.message);
      throw err;
    }
  }

  // Authenticated recovery execution
  async restartNginx(token = this.apiKey) {
    return this._fetchWithTimeout('/api/recovery/restart-nginx', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${token}`,
      },
      body: JSON.stringify({
        action: 'RESTART_NGINX',
        reason: 'Authorized administrator manual recovery triggered via DRIFTRECOVER Dashboard',
      }),
    });
  }
}

export const apiClient = new ApiClient();
