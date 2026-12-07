# DRIFTRECOVER

> **Configuration-Aware Linux Incident Detection, Automated Remediation and Recovery Verification**

A centralized enterprise DevOps dashboard and automated self-healing framework designed for Linux infrastructure monitoring, configuration management governance, automated incident recovery, and verification audit logging.

---

## 🛠️ Technology Stack

- **Frontend:** React.js, Vite, Tailwind CSS, Lucide React icons, Recharts
- **Backend:** Python Flask REST API, SQLite, Subprocess Security Wrapper
- **DevOps Infrastructure:** Ubuntu Server (VMware), Nagios Core 4.5.14, Puppet, Ansible, Nginx (Port 8080)
- **Architecture:** Windows Host (Frontend) &harr; Ubuntu VMware Guest (Backend & Infrastructure)

---

## 🌟 Key Features

1. **Executive Overview Dashboard**
   - Live summary metrics for Nagios, Nginx, Puppet, Ansible, Total Incidents, and Recovery Success Rate.
   - Interactive 24-hour service availability & latency chart (Recharts).
   - Incident timeline and remediation efficiency breakdown.

2. **Infrastructure Monitoring**
   - Monitored host target: `driftrecover-server` (`127.0.0.1:8080`).
   - Host resource gauges: CPU utilization, Memory (RAM), Disk usage, System Load Average, Uptime.
   - Nagios Core 4.5.14 service check output display ($SERVICEOUTPUT$).
   - Direct link to Nagios web interface.

3. **Service Health Center**
   - Detailed status cards for all monitored daemons (Nginx HTTP 8080, SSH, Puppet Agent, Disk Partition, System Load, SQLite Integrity).
   - Filter by status (OK, WARNING, CRITICAL) and keyword search.

4. **Incident Management & Triage**
   - Filterable incident table tracking Incident ID, Incident Type, Detection Time, Affected Service, Severity, Recovery Status, and Verification Status.
   - Diagnostic drawer with complete incident lifecycle telemetry.

5. **Automated Remediation Engine**
   - Interactive visualizer of the 7-step self-healing sequence:
     1. Failure Detected &rarr; 2. HARD CRITICAL Reached &rarr; 3. Event Handler Triggered &rarr; 4. Ansible Playbook Executed &rarr; 5. Nginx Restored &rarr; 6. HTTP Health Check Verified &rarr; 7. SQLite Audit Committed.
   - Real-time terminal log viewer with syntax coloring and copy functionality.
   - Authorized manual recovery trigger protected by Bearer token authentication.
   - **Zero Arbitrary Shell Execution:** Execution is strictly restricted to approved playbooks.

6. **Configuration Management (Puppet)**
   - Puppet agent catalog state, applied resources, and package tracking (`nginx`).
   - Managed file checksum and permissions monitor (`/etc/nginx/nginx.conf`, `/etc/nginx/sites-available/driftrecover`).
   - Configuration drift detection view with side-by-side diff comparison.

7. **Audit Trail & Regulatory Ledger**
   - Backed by SQLite database (`/var/lib/driftrecover/incidents.db`).
   - Search, action filters, pagination, and one-click export to CSV and JSON.

8. **Interactive Architecture Map**
   - End-to-end pipeline map illustrating how Nginx, Nagios, Event Handler, Ansible, HTTP Verification, SQLite, and Puppet interact.

9. **Settings & Host Integration**
   - Configurable Ubuntu VM IP address, API Bearer token, Nagios UI URL, and polling intervals.
   - One-click ping tester measuring live round-trip latency to the Ubuntu VM.
   - Built-in Demonstration Mode toggle with honest labeling for evaluation without live VM.

---

## 📂 Project Structure

```
d:\devops project\
├── frontend\                         # React.js + Vite + Tailwind CSS Dashboard
│   ├── src\
│   │   ├── api\                      # API client & realistic demo dataset
│   │   ├── components\
│   │   │   ├── common\               # StatCard, StatusBadge, TerminalLog, RecoveryModal
│   │   │   ├── layout\               # Sidebar, Header, ConnectionBanner
│   │   │   └── views\                # 9 Section Views
│   │   ├── context\                  # Global state, polling, notifications
│   │   ├── App.jsx
│   │   └── index.css
│   ├── package.json
│   ├── vite.config.js
│   └── tailwind.config.js
├── backend\                          # Python Flask REST API for Ubuntu Server
│   ├── app.py                        # REST API routes and security decorators
│   ├── config.py                     # Environment variables and file paths
│   ├── requirements.txt
│   ├── database\
│   │   ├── schema.sql                # SQLite schema for incidents
│   │   ├── init_db.py                # Database seed script
│   │   └── db.py                     # Connection and query helpers
│   ├── services\
│   │   ├── nagios_service.py         # Nagios status.dat parser & HTTP probe
│   │   ├── puppet_service.py         # Puppet YAML parser & file drift check
│   │   ├── recovery_service.py       # Safe Ansible runner + HTTP 8080 probe + audit log
│   │   └── system_service.py         # Linux host resource metrics
│   ├── playbooks\
│   │   └── recover_nginx.yml         # Approved Ansible recovery playbook
│   ├── event_handlers\
│   │   └── handle_nginx_failure.sh   # Nagios event handler script
│   └── systemd\
│       └── driftrecover-api.service  # Ubuntu systemd service unit
├── docs\
│   ├── API.md                        # Complete REST API specification
│   ├── ARCHITECTURE.md               # Architecture & recovery lifecycle design
│   └── UBUNTU_SETUP.md               # Step-by-step VMware Ubuntu deployment guide
└── README.md
```

---

## 🚀 Quick Start Guide

### 1. Running the Frontend on Windows

```powershell
# Navigate to frontend
cd frontend

# Install dependencies (already installed)
npm install

# Start Vite development server
npm run dev
```

Open your browser at **`http://localhost:3000`**.

> **Note:** By default, **Demonstration Mode** is active so you can immediately explore the complete dashboard with realistic data. When your Ubuntu VM is started, configure its IP in **Settings** and toggle Demo Mode OFF to read live monitoring data.

---

### 2. Running the Backend on Ubuntu Server (VMware)

See the detailed guide in [docs/UBUNTU_SETUP.md](file:///d:/devops%20project/docs/UBUNTU_SETUP.md).

Quick summary:
```bash
# 1. On Ubuntu, install dependencies
sudo apt update && sudo apt install -y python3-pip python3-venv sqlite3 curl

# 2. Copy backend directory to /opt/driftrecover/backend
# 3. Create venv and install requirements
cd /opt/driftrecover/backend
python3 -m venv venv
source venv/bin/activate
pip install -r requirements.txt

# 4. Initialize SQLite Database
python3 database/init_db.py

# 5. Start Backend API
python3 app.py
```

---

## 🔒 Security & Safe Remediation Design

- **Least Privilege:** Web users cannot run arbitrary terminal commands.
- **Fixed Allow-List:** Only approved actions (`RESTART_NGINX`) are accepted.
- **Input Sanitization & Subprocess Isolation:** Subprocesses run without `shell=True`, preventing parameter tampering.
- **Audit Immutability:** Every recovery trigger is verified with HTTP 200 OK and recorded permanently into `/var/lib/driftrecover/incidents.db`.

---

## 🎓 College DevOps Project Defense Tips

When presenting this project for your final-year viva / evaluation:
1. **Show the Problem:** Explain that traditional monitoring only alerts admins, leading to prolonged Mean Time to Recovery (MTTR).
2. **Demonstrate Configuration Awareness:** Explain how Puppet enforces the baseline and detects unauthorized port or permission changes.
3. **Trigger Live Remediation:** Stop Nginx (`systemctl stop nginx` inside Ubuntu) and watch Nagios detect the failure, trigger the event handler, execute the Ansible playbook, verify the HTTP endpoint, and log the audit record.
4. **Show Audit Logs:** Demonstrate the SQLite audit records with duration and verification status.
