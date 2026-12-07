import sqlite3
import os
import logging
from config import Config

logger = logging.getLogger("driftrecover.db")

def get_db_connection(db_path=None):
    path = db_path or Config.DB_PATH

    # Ensure directory exists
    db_dir = os.path.dirname(path)
    if db_dir and not os.path.exists(db_dir):
        try:
            os.makedirs(db_dir, exist_ok=True)
        except OSError as e:
            logger.warning(f"Could not create database directory {db_dir}: {e}")

    conn = sqlite3.connect(path, timeout=10)
    conn.row_factory = sqlite3.Row
    return conn

def init_database(db_path=None):
    path = db_path or Config.DB_PATH
    schema_path = os.path.join(os.path.dirname(__file__), "schema.sql")

    with open(schema_path, "r", encoding="utf-8") as f:
        schema_sql = f.read()

    conn = get_db_connection(path)
    try:
        with conn:
            conn.executescript(schema_sql)
        logger.info(f"Initialized SQLite database successfully at {path}")
    finally:
        conn.close()

def query_all_incidents(db_path=None, limit=100):
    path = db_path or Config.DB_PATH
    if not os.path.exists(path):
        return []

    conn = get_db_connection(path)
    try:
        cursor = conn.cursor()
        cursor.execute(
            """
            SELECT
                id,
                incident_id as incidentId,
                incident_type as incidentType,
                detected_at as detectedAt,
                affected_service as affectedService,
                severity,
                nagios_state as nagiosState,
                recovery_action as recoveryAction,
                recovery_status as recoveryStatus,
                verification_status as verificationStatus,
                duration_seconds as durationSeconds,
                operator,
                details,
                resolved_at as resolvedAt
            FROM incidents
            ORDER BY id DESC
            LIMIT ?
            """,
            (limit,)
        )
        rows = [dict(row) for row in cursor.fetchall()]
        return rows
    except Exception as e:
        logger.error(f"Error querying incidents from {path}: {e}")
        return []
    finally:
        conn.close()

def record_incident_recovery(incident_data, db_path=None):
    path = db_path or Config.DB_PATH
    conn = get_db_connection(path)
    try:
        with conn:
            cursor = conn.cursor()
            cursor.execute(
                """
                INSERT INTO incidents (
                    incident_id, incident_type, detected_at, affected_service,
                    severity, nagios_state, recovery_action, recovery_status,
                    verification_status, duration_seconds, operator, details, resolved_at
                ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
                """,
                (
                    incident_data.get("incident_id"),
                    incident_data.get("incident_type", "NGINX_DOWN"),
                    incident_data.get("detected_at"),
                    incident_data.get("affected_service", "nginx:8080"),
                    incident_data.get("severity", "CRITICAL"),
                    incident_data.get("nagios_state", "HARD CRITICAL"),
                    incident_data.get("recovery_action", "RESTART_NGINX"),
                    incident_data.get("recovery_status", "SUCCESS"),
                    incident_data.get("verification_status", "PASSED"),
                    incident_data.get("duration_seconds", 0.0),
                    incident_data.get("operator", "WEB_DASHBOARD_ADMIN"),
                    incident_data.get("details", ""),
                    incident_data.get("resolved_at")
                )
            )
            return cursor.lastrowid
    except Exception as e:
        logger.error(f"Failed to record incident in SQLite: {e}")
        raise
    finally:
        conn.close()
