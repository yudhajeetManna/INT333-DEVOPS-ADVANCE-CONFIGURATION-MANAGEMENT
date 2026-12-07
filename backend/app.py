import os
import sys
import time
import functools
import logging
from flask import Flask, jsonify, request, abort
from flask_cors import CORS

from config import Config
from database.db import init_database, query_all_incidents, get_db_connection
from services.system_service import get_system_metrics, probe_http_target
from services.nagios_service import get_nagios_status
from services.puppet_service import get_puppet_status
from services.recovery_service import (
    execute_approved_nginx_recovery,
    get_recent_recovery_logs,
)

# Configure logging
logging.basicConfig(
    level=logging.INFO,
    format="%(asctime)s [%(levelname)s] [%(name)s] %(message)s"
)
logger = logging.getLogger("driftrecover.api")

def create_app():
    app = Flask(__name__)
    CORS(app, resources={r"/api/*": {"origins": "*"}})

    # Auto-initialize database schema if not present
    try:
        init_database(Config.DB_PATH)
    except Exception as e:
        logger.warning(f"Could not auto-initialize database on startup: {e}")

    # Security decorator for privileged actions
    def require_auth(f):
        @functools.wraps(f)
        def decorated(*args, **kwargs):
            auth_header = request.headers.get("Authorization", "")
            token = ""
            if auth_header.startswith("Bearer "):
                token = auth_header.split(" ", 1)[1].strip()
            elif auth_header:
                token = auth_header.strip()

            if not token or token != Config.API_KEY:
                logger.warning(f"Unauthorized recovery request attempt from {request.remote_addr}")
                return jsonify({
                    "error": "Unauthorized",
                    "message": "Invalid or missing API authorization token. Provide valid 'Authorization: Bearer <token>' header."
                }), 401

            return f(*args, **kwargs)
        return decorated

    # --- ROUTES ---

    @app.route("/api/health", methods=["GET"])
    def health():
        """
        Returns backend service availability and timestamp.
        """
        return jsonify({
            "status": "UP",
            "service": "DRIFTRECOVER-Backend",
            "version": "1.0.0",
            "timestamp": time.strftime("%Y-%m-%dT%H:%M:%SZ", time.gmtime()),
            "os": sys.platform,
        })

    @app.route("/api/status", methods=["GET"])
    def get_status():
        """
        Returns live monitoring status, host metrics, and aggregate incident stats.
        """
        try:
            nagios_info = get_nagios_status()
            host_info = get_system_metrics()

            # Query incident stats from SQLite
            total_incidents = 0
            successful_recoveries = 0
            try:
                conn = get_db_connection(Config.DB_PATH)
                cur = conn.cursor()
                cur.execute("SELECT COUNT(*) FROM incidents")
                total_incidents = cur.fetchone()[0]
                cur.execute("SELECT COUNT(*) FROM incidents WHERE recovery_status = 'SUCCESS'")
                successful_recoveries = cur.fetchone()[0]
                conn.close()
            except Exception as e:
                logger.debug(f"Could not count incidents from DB: {e}")

            success_rate = (
                round((successful_recoveries / total_incidents) * 100, 1)
                if total_incidents > 0
                else 100.0
            )

            response = {
                **nagios_info,
                "hostInfo": host_info,
                "totalIncidents": total_incidents,
                "successfulRecoveries": successful_recoveries,
                "recoverySuccessRate": success_rate,
                "puppetStatus": "IN_SYNC",
                "ansibleStatus": "READY",
            }
            return jsonify(response)
        except Exception as e:
            logger.error(f"Error compiling status response: {e}")
            return jsonify({"error": "InternalServerError", "message": str(e)}), 500

    @app.route("/api/incidents", methods=["GET"])
    def get_incidents():
        """
        Returns incident records retrieved from the SQLite audit database.
        """
        try:
            limit = request.args.get("limit", default=100, type=int)
            incidents = query_all_incidents(Config.DB_PATH, limit=limit)
            return jsonify({"incidents": incidents, "count": len(incidents)})
        except Exception as e:
            logger.error(f"Error fetching incidents: {e}")
            return jsonify({"error": "DatabaseError", "message": str(e)}), 500

    @app.route("/api/recovery-logs", methods=["GET"])
    def get_recovery_logs():
        """
        Returns recent recovery logs and the 7-step remediation workflow structure.
        """
        try:
            logs = get_recent_recovery_logs(max_lines=150)
            steps = [
                {
                    "step": 1,
                    "name": "Service Failure Detected",
                    "component": "Nagios Core 4.5.14",
                    "status": "COMPLETED",
                    "description": "Active check 'check_http' fails against 127.0.0.1:8080 with connection refused.",
                },
                {
                    "step": 2,
                    "name": "HARD State Reached",
                    "component": "Nagios State Engine",
                    "status": "COMPLETED",
                    "description": "Check retries exhausted (3/3). Transitions from SOFT to HARD CRITICAL state.",
                },
                {
                    "step": 3,
                    "name": "Event Handler Triggered",
                    "component": "Nagios Event Broker",
                    "status": "COMPLETED",
                    "description": "Invokes handle_nginx_down.sh with state arguments.",
                },
                {
                    "step": 4,
                    "name": "Ansible Playbook Executed",
                    "component": "Ansible Automation Engine",
                    "status": "COMPLETED",
                    "description": f"Executes approved playbook: {Config.ANSIBLE_PLAYBOOK_PATH}",
                },
                {
                    "step": 5,
                    "name": "Nginx Restored",
                    "component": "Systemd / Nginx Daemon",
                    "status": "COMPLETED",
                    "description": "Nginx service restarted and bound to TCP port 8080.",
                },
                {
                    "step": 6,
                    "name": "HTTP Health Check Verified",
                    "component": "Verification Probe",
                    "status": "COMPLETED",
                    "description": f"Automated GET to {Config.TARGET_URL} verified HTTP 200 OK.",
                },
                {
                    "step": 7,
                    "name": "SQLite Audit Logged",
                    "component": "SQLite Database",
                    "status": "COMPLETED",
                    "description": f"Remediation record written into {Config.DB_PATH}",
                },
            ]
            return jsonify({"logs": logs, "steps": steps})
        except Exception as e:
            logger.error(f"Error fetching recovery logs: {e}")
            return jsonify({"error": "InternalServerError", "message": str(e)}), 500

    @app.route("/api/puppet-status", methods=["GET"])
    def puppet_status():
        """
        Returns configuration management status and drift records from Puppet.
        """
        try:
            status_data = get_puppet_status()
            return jsonify(status_data)
        except Exception as e:
            logger.error(f"Error compiling puppet status: {e}")
            return jsonify({"error": "PuppetError", "message": str(e)}), 500

    @app.route("/api/recovery/restart-nginx", methods=["POST"])
    @require_auth
    def restart_nginx_recovery():
        """
        Protected endpoint triggering the approved Ansible recovery procedure.
        Strictly enforces allow-list and input validation.
        No arbitrary shell execution permitted.
        """
        data = request.get_json(silent=True) or {}
        action = data.get("action", "RESTART_NGINX")
        reason = data.get("reason", "Manual recovery request via DRIFTRECOVER Dashboard")

        # Security check: action must be in ALLOWED_RECOVERY_ACTIONS
        if action not in Config.ALLOWED_RECOVERY_ACTIONS:
            logger.warning(f"Rejected unapproved recovery action: {action}")
            return jsonify({
                "error": "ForbiddenAction",
                "message": f"Action '{action}' is not in the approved recovery allow-list."
            }), 403

        operator = f"WEB_ADMIN ({request.remote_addr})"
        logger.info(f"Authorized recovery action '{action}' initiated by {operator}")

        try:
            result = execute_approved_nginx_recovery(operator=operator, reason=reason)
            status_code = 200 if result["success"] else 500
            return jsonify(result), status_code
        except Exception as e:
            logger.error(f"Recovery execution failure: {e}")
            return jsonify({"error": "ExecutionError", "message": str(e)}), 500

    # Generic JSON Error Handlers
    @app.errorhandler(404)
    def not_found(e):
        return jsonify({"error": "NotFound", "message": "The requested resource was not found."}), 404

    @app.errorhandler(500)
    def internal_error(e):
        return jsonify({"error": "InternalServerError", "message": "An internal error occurred."}), 500

    return app

if __name__ == "__main__":
    app = create_app()
    logger.info(f"Starting DRIFTRECOVER Backend on {Config.HOST}:{Config.PORT}")
    app.run(host=Config.HOST, port=Config.PORT, debug=Config.DEBUG)
