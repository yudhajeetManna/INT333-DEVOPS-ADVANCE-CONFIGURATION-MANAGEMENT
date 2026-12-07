-- DRIFTRECOVER SQLite Audit Database Schema
-- Default Location: /var/lib/driftrecover/incidents.db

CREATE TABLE IF NOT EXISTS incidents (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    incident_id TEXT UNIQUE NOT NULL,
    incident_type TEXT NOT NULL,
    detected_at TEXT NOT NULL,
    affected_service TEXT NOT NULL DEFAULT 'nginx:8080',
    severity TEXT NOT NULL DEFAULT 'CRITICAL',
    nagios_state TEXT DEFAULT 'HARD CRITICAL',
    recovery_action TEXT NOT NULL,
    recovery_status TEXT NOT NULL,          -- SUCCESS, FAILED, IN_PROGRESS
    verification_status TEXT NOT NULL,      -- PASSED, FAILED, PENDING
    duration_seconds REAL DEFAULT 0.0,
    operator TEXT DEFAULT 'NAGIOS_EVENT_HANDLER',
    details TEXT,
    resolved_at TEXT
);

CREATE INDEX IF NOT EXISTS idx_incidents_detected_at ON incidents(detected_at DESC);
CREATE INDEX IF NOT EXISTS idx_incidents_severity ON incidents(severity);
CREATE INDEX IF NOT EXISTS idx_incidents_recovery_status ON incidents(recovery_status);

CREATE TABLE IF NOT EXISTS recovery_logs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    incident_id TEXT,
    log_level TEXT DEFAULT 'INFO',
    message TEXT NOT NULL,
    created_at TEXT DEFAULT (datetime('now', 'localtime')),
    FOREIGN KEY(incident_id) REFERENCES incidents(incident_id)
);
