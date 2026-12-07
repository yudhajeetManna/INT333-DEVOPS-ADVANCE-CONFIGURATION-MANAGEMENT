# DRIFTRECOVER - System Architecture & Engineering Design

**DRIFTRECOVER** is an enterprise-grade automated incident detection, remediation, and verification platform designed for Linux infrastructure environments.

---

## 1. High-Level Architecture Diagram

```
+-----------------------------------------------------------------------------------+
|                            UBUNTU SERVER (VMWARE GUEST)                           |
+-----------------------------------------------------------------------------------+
|                                                                                   |
|  +-------------------+                                                            |
|  |   Nginx Server    |<--------------------+ (Restarts Service)                   |
|  |    (Port 8080)    |                     |                                      |
|  +---------+---------+                     |                                      |
|            |                               |                                      |
|            | (Active HTTP Probe)           |                                      |
|            v                               |                                      |
|  +---------+---------+                     |                                      |
|  |  Nagios Core      |                     |                                      |
|  |      v4.5.14      |                     |                                      |
|  +---------+---------+                     |                                      |
|            | (State Engine: 3 Retries)     |                                      |
|            v                               |                                      |
|  +---------+---------+                     |                                      |
|  |   HARD CRITICAL   |                     |                                      |
|  |    Transition     |                     |                                      |
|  +---------+---------+                     |                                      |
|            |                               |                                      |
|            | (Invokes Event Broker)        |                                      |
|            v                               |                                      |
|  +---------+---------+                     |                                      |
|  |   Event Handler   |                     |                                      |
|  |   (POSIX Script)  |                     |                                      |
|  +---------+---------+                     |                                      |
|            |                               |                                      |
|            | (Restricted Allow-list)       |                                      |
|            v                               |                                      |
|  +---------+---------+                     |                                      |
|  |  Ansible Engine   |---------------------+                                      |
|  | recover_nginx.yml |                                                            |
|  +---------+---------+                                                            |
|            |                                                                      |
|            | (Post-Remediation Verification Probe)                                |
|            v                                                                      |
|  +---------+---------+                                                            |
|  | HTTP Verification | (curl -s http://127.0.0.1:8080 returns 200 OK)             |
|  +---------+---------+                                                            |
|            |                                                                      |
|            | (Audit Commit)                                                       |
|            v                                                                      |
|  +---------+---------+      +--------------------+                                |
|  | SQLite Audit DB   |      | Puppet Agent       | (Maintains Desired State       |
|  |   incidents.db    |      | Config Enforcer    |  & Restores Catalog Baseline)  |
|  +---------+---------+      +--------------------+                                |
|            ^                                                                      |
|            |                                                                      |
|  +---------+---------+                                                            |
|  | Flask REST API    |                                                            |
|  |    (Port 5000)    |                                                            |
|  +---------+---------+                                                            |
+------------|----------------------------------------------------------------------+
             | (REST HTTP / CORS)
             v
+-----------------------------------------------------------------------------------+
|                         WINDOWS WORKSTATION (HOST MACHINE)                        |
|  +-----------------------------------------------------------------------------+  |
|  |                      DRIFTRECOVER Web Dashboard                             |  |
|  |           React.js + Vite + Tailwind CSS + Lucide + Recharts                |  |
|  +-----------------------------------------------------------------------------+  |
+-----------------------------------------------------------------------------------+
```

---

## 2. Component Roles & Technology Stack

| Component | Technology | Version | Purpose in DRIFTRECOVER |
|---|---|---|---|
| **Monitored Workload** | Nginx | 1.18+ | Target web service bound to TCP port 8080 |
| **Detection Engine** | Nagios Core | 4.5.14 | Continuous active service probing with SOFT/HARD state engine |
| **Event Broker** | Bash Script | POSIX | Intercepts HARD CRITICAL state and dispatches recovery |
| **Remediation Engine** | Ansible | 2.12+ | Safe, idempotent playbook execution (`recover_nginx.yml`) |
| **Config Governance** | Puppet | 7.x | Continuous baseline catalog enforcement and drift detection |
| **Audit Ledger** | SQLite | 3.x | Immutable audit log of all incidents, recoveries, and durations |
| **Backend REST API** | Python Flask | 2.3+ | Provides JSON endpoints, security validation, and probe telemetry |
| **Frontend UI** | React / Vite | React 18 | Dark navy enterprise DevOps monitoring dashboard |

---

## 3. The 7-Step Closed-Loop Remediation Sequence

1. **Failure Occurrence**: Nginx process terminates or encounters port conflict.
2. **Nagios Detection**: `check_http -H 127.0.0.1 -p 8080` exits with non-zero return code (CRITICAL).
3. **State Escalation**: Nagios state machine enters SOFT CRITICAL, retries 3 times, then escalates to HARD CRITICAL.
4. **Event Handler Dispatch**: Nagios calls `handle_nginx_down.sh CRITICAL HARD 3`.
5. **Approved Playbook Execution**: Script triggers `/usr/bin/ansible-playbook /opt/driftrecover/playbooks/recover_nginx.yml` locally.
6. **Integrity Probe**: Verification engine sends HTTP GET request to `http://127.0.0.1:8080`.
7. **Audit Record Commit**: Once HTTP 200 OK is verified, a structured record is committed into `/var/lib/driftrecover/incidents.db`.

---

## 4. Security Architecture & Least Privilege

The architecture enforces strict security controls:
- **No Arbitrary Shell Execution**: The dashboard never accepts raw bash or terminal commands.
- **Fixed Allow-List**: Only explicitly registered remediation routines (`RESTART_NGINX`) are executed.
- **Subprocess Isolation**: Subprocesses are invoked with array arguments (`shell=False`) preventing injection.
- **Bearer Token Authentication**: The recovery endpoint requires a secret authorization header.
- **Audit Immutability**: Every action, manual or automated, produces an audit log entry with timestamp and operator metadata.
