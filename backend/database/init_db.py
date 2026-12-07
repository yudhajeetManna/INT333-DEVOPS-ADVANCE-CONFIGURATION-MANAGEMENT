#!/usr/bin/env python3
"""
Initialize DRIFTRECOVER SQLite Audit Database
Creates tables and seeds sample incidents if table is empty.
Usage: python3 database/init_db.py
"""

import sys
import os
import datetime

# Add parent directory to path
sys.path.insert(0, os.path.dirname(os.path.dirname(os.path.abspath(__file__))))

from database.db import init_database, get_db_connection, Config

def seed_sample_data(conn):
    cursor = conn.cursor()
    cursor.execute("SELECT COUNT(*) FROM incidents")
    count = cursor.fetchone()[0]

    if count > 0:
        print(f"Database already contains {count} records. Skipping seed.")
        return

    now = datetime.datetime.now()
    sample_records = [
        (
            "INC-20261125-001",
            "NGINX_DOWN",
            (now - datetime.timedelta(minutes=18)).strftime("%Y-%m-%d %H:%M:%S"),
            "nginx:8080",
            "CRITICAL",
            "HARD CRITICAL",
            "RESTART_NGINX",
            "SUCCESS",
            "PASSED",
            4.1,
            "NAGIOS_EVENT_HANDLER",
            "Nagios detected TCP connection refused on 127.0.0.1:8080. Event handler invoked approved Ansible recovery playbook 'recover_nginx.yml'. Service restarted and verified with HTTP 200 OK.",
            (now - datetime.timedelta(minutes=18, seconds=-4)).strftime("%Y-%m-%d %H:%M:%S")
        ),
        (
            "INC-20261125-002",
            "CONFIG_DRIFT_PORT",
            (now - datetime.timedelta(hours=3, minutes=45)).strftime("%Y-%m-%d %H:%M:%S"),
            "puppet:nginx.conf",
            "WARNING",
            "SOFT WARNING",
            "PUPPET_REMEDIATE",
            "SUCCESS",
            "PASSED",
            6.2,
            "PUPPET_AGENT_CRON",
            "Unauthorized manual alteration detected in /etc/nginx/sites-available/default (listen port changed from 8080 to 8081). Puppet restored baseline configuration file catalog.",
            (now - datetime.timedelta(hours=3, minutes=44)).strftime("%Y-%m-%d %H:%M:%S")
        ),
        (
            "INC-20261125-003",
            "NGINX_PROCESS_CRASH",
            (now - datetime.timedelta(hours=7, minutes=10)).strftime("%Y-%m-%d %H:%M:%S"),
            "nginx:8080",
            "CRITICAL",
            "HARD CRITICAL",
            "RESTART_NGINX",
            "SUCCESS",
            "PASSED",
            3.8,
            "NAGIOS_EVENT_HANDLER",
            "Nginx master process exited abruptly (SIGKILL). Event handler triggered Ansible remediation. Process restored and verified via HTTP probe.",
            (now - datetime.timedelta(hours=7, minutes=9)).strftime("%Y-%m-%d %H:%M:%S")
        ),
        (
            "INC-20261125-004",
            "HTTP_502_BAD_GATEWAY",
            (now - datetime.timedelta(hours=10, minutes=30)).strftime("%Y-%m-%d %H:%M:%S"),
            "nginx:upstream",
            "CRITICAL",
            "HARD CRITICAL",
            "RELOAD_CONFIG_AND_RESTART",
            "SUCCESS",
            "PASSED",
            4.9,
            "NAGIOS_EVENT_HANDLER",
            "Nagios check_http returned HTTP/1.1 502 Bad Gateway. Upstream socket unresponsive. Playbook purged stale PID, restarted service, and verified health.",
            (now - datetime.timedelta(hours=10, minutes=29)).strftime("%Y-%m-%d %H:%M:%S")
        ),
        (
            "INC-20261125-005",
            "CONFIG_PERMISSION_DRIFT",
            (now - datetime.timedelta(hours=12, minutes=5)).strftime("%Y-%m-%d %H:%M:%S"),
            "puppet:permissions",
            "WARNING",
            "SOFT WARNING",
            "PUPPET_ENFORCE_PERMISSIONS",
            "SUCCESS",
            "PASSED",
            2.7,
            "PUPPET_AGENT_CRON",
            "File mode on /etc/nginx/nginx.conf drifted to 0777. Puppet agent reconciled mode to 0644 (owner root:root).",
            (now - datetime.timedelta(hours=12, minutes=4)).strftime("%Y-%m-%d %H:%M:%S")
        ),
    ]

    cursor.executemany(
        """
        INSERT INTO incidents (
            incident_id, incident_type, detected_at, affected_service,
            severity, nagios_state, recovery_action, recovery_status,
            verification_status, duration_seconds, operator, details, resolved_at
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        """,
        sample_records
    )
    conn.commit()
    print(f"Successfully seeded {len(sample_records)} incident records.")

if __name__ == "__main__":
    db_target = Config.DB_PATH
    print(f"Target SQLite database path: {db_target}")
    try:
        init_database(db_target)
        conn = get_db_connection(db_target)
        seed_sample_data(conn)
        conn.close()
        print("Database initialization complete.")
    except Exception as e:
        print(f"Error initializing database: {e}", file=sys.stderr)
        sys.exit(1)
