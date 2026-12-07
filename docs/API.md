# DRIFTRECOVER REST API Documentation

The **DRIFTRECOVER** backend provides a RESTful interface running on Python Flask inside the Ubuntu VMware server. It exposes live infrastructure status, incident history, Puppet configuration status, and protected remediation execution.

Base URL default: `http://<UBUNTU_VM_IP>:5000`

---

## 1. Authentication

Privileged endpoints require Bearer token authorization:

```http
Authorization: Bearer <DRIFTRECOVER_API_KEY>
```

Authentication requires a secret configured through the `DRIFTRECOVER_API_KEY` environment variable. No default API key is provided.

---

## 2. API Endpoints

### A. Health Probe
- **Endpoint:** `GET /api/health`
- **Auth Required:** No
- **Description:** Verifies that the Flask backend process is active and responding.

#### Response (200 OK):
```json
{
  "os": "linux",
  "service": "DRIFTRECOVER-Backend",
  "status": "UP",
  "timestamp": "2026-11-25T14:35:10Z",
  "version": "1.0.0"
}
```

---

### B. Monitoring Status & Host Metrics
- **Endpoint:** `GET /api/status`
- **Auth Required:** No
- **Description:** Aggregates live Nagios Core 4.5.14 status, HTTP port 8080 probe, Ubuntu host resources (CPU, RAM, Disk, Uptime), and recovery metrics.

#### Response (200 OK):
```json
{
  "ansibleStatus": "READY",
  "hostInfo": {
    "cpuUsage": 18.4,
    "diskUsage": 34.8,
    "hostname": "driftrecover-server",
    "ip": "127.0.0.1",
    "kernel": "5.15.0-107-generic",
    "loadAverage": [0.15, 0.22, 0.18],
    "memoryUsage": 42.1,
    "os": "Ubuntu 22.04.4 LTS",
    "targetUrl": "http://127.0.0.1:8080",
    "uptime": "14 days, 6 hours, 22 mins"
  },
  "lastCheckTimestamp": "2026-11-25T14:35:10Z",
  "nagiosCheckOutput": "HTTP OK: HTTP/1.1 200 OK - 612 bytes in 0.003s",
  "nagiosState": "OK",
  "nagiosStateType": "HARD",
  "nagiosStatus": "UP",
  "nagiosVersion": "4.5.14",
  "nginxPort": 8080,
  "nginxStatus": "UP",
  "puppetStatus": "IN_SYNC",
  "recoverySuccessRate": 95.8,
  "services": [
    {
      "attempt": "1/3",
      "checkCommand": "check_http -H 127.0.0.1 -p 8080 -u /",
      "description": "Core monitored web service responding on TCP port 8080",
      "id": "srv-nginx-http",
      "lastCheck": "Just now",
      "latency": "3.2ms",
      "name": "Nginx HTTP Service",
      "pluginOutput": "HTTP OK: HTTP/1.1 200 OK - 612 bytes",
      "port": 8080,
      "stateType": "HARD",
      "status": "OK"
    }
  ],
  "successfulRecoveries": 23,
  "totalIncidents": 24
}
```

---

### C. Incident Audit Records
- **Endpoint:** `GET /api/incidents`
- **Auth Required:** No
- **Query Parameters:** `limit` (optional, default: 100)
- **Description:** Returns immutable incident records queried from SQLite (`/var/lib/driftrecover/incidents.db`).

#### Response (200 OK):
```json
{
  "count": 2,
  "incidents": [
    {
      "id": 1,
      "incidentId": "INC-20261125-001",
      "incidentType": "NGINX_DOWN",
      "affectedService": "nginx:8080",
      "severity": "CRITICAL",
      "nagiosState": "HARD CRITICAL",
      "detectedAt": "2026-11-25 19:42:10",
      "recoveryAction": "RESTART_NGINX",
      "recoveryStatus": "SUCCESS",
      "verificationStatus": "PASSED",
      "durationSeconds": 4.1,
      "operator": "NAGIOS_EVENT_HANDLER",
      "details": "Nagios detected TCP connection refused on 127.0.0.1:8080. Event handler invoked approved Ansible recovery playbook 'recover_nginx.yml'. Service restarted and verified with HTTP 200 OK.",
      "resolvedAt": "2026-11-25 19:42:14"
    }
  ]
}
```

---

### D. Recovery Logs & Pipeline Workflow
- **Endpoint:** `GET /api/recovery-logs`
- **Auth Required:** No
- **Description:** Returns the recent remediation log stream from `/var/log/driftrecover/recovery.log` along with the 7-step remediation pipeline structure.

---

### E. Configuration Management (Puppet) Status
- **Endpoint:** `GET /api/puppet-status`
- **Auth Required:** No
- **Description:** Parses Puppet agent's `last_run_summary.yaml`, checksums of managed files (`/etc/nginx/nginx.conf`, `/etc/nginx/sites-available/driftrecover`), package status, and detected drift events.

---

### F. Trigger Approved Nginx Remediation
- **Endpoint:** `POST /api/recovery/restart-nginx`
- **Auth Required:** **Yes** (`Authorization: Bearer <token>`)
- **Headers:** `Content-Type: application/json`

#### Request Body:
```json
{
  "action": "RESTART_NGINX",
  "reason": "Authorized administrator manual recovery triggered via DRIFTRECOVER Dashboard"
}
```

#### Security Validation:
1. `action` must strictly match `"RESTART_NGINX"`. Arbitrary values are rejected with `403 Forbidden`.
2. Safe subprocess execution:
   ```python
   subprocess.run(['/usr/bin/ansible-playbook', playbook_path, '-c', 'local'], timeout=30)
   ```
3. HTTP probe verifies `http://127.0.0.1:8080` returns `200 OK`.
4. Incident audit row recorded into `/var/lib/driftrecover/incidents.db`.

#### Response (200 OK):
```json
{
  "commandExecuted": "/usr/bin/ansible-playbook /opt/driftrecover/playbooks/recover_nginx.yml -c local",
  "durationSeconds": 3.84,
  "httpVerification": {
    "healthy": true,
    "http_code": 200,
    "latency_ms": 3.4,
    "message": "HTTP OK: HTTP/1.1 200 OK - 612 bytes in 0.003s",
    "status": "UP"
  },
  "incidentId": "INC-20261125-142",
  "message": "Remediation procedure completed with recovery status 'SUCCESS' and verification 'PASSED'.",
  "recoveryStatus": "SUCCESS",
  "success": true,
  "verificationStatus": "PASSED"
}
```
