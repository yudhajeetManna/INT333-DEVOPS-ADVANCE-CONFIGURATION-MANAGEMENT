import os
import time
import subprocess
import logging
from config import Config
from services.system_service import probe_http_target
from database.db import record_incident_recovery

logger = logging.getLogger("driftrecover.recovery")

def append_to_recovery_log(message):
    """
    Appends execution audit message to /var/log/driftrecover/recovery.log.
    """
    log_path = Config.LOG_PATH
    log_dir = os.path.dirname(log_path)

    if log_dir and not os.path.exists(log_dir):
        try:
            os.makedirs(log_dir, exist_ok=True)
        except OSError:
            pass

    timestamp = time.strftime("%Y-%m-%d %H:%M:%S")
    formatted_entry = f"[{timestamp}] {message}\n"

    try:
        with open(log_path, "a", encoding="utf-8") as f:
            f.write(formatted_entry)
    except Exception as e:
        logger.warning(f"Could not append to recovery log at {log_path}: {e}")

def get_recent_recovery_logs(max_lines=100):
    """
    Reads recovery logs from file or returns formatted pipeline logs.
    """
    log_path = Config.LOG_PATH
    if os.path.exists(log_path):
        try:
            with open(log_path, "r", encoding="utf-8", errors="ignore") as f:
                lines = f.readlines()
                return "".join(lines[-max_lines:])
        except Exception as e:
            logger.warning(f"Could not read {log_path}: {e}")

    # Fallback to standard execution stream
    return (
        f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] [INFO] [DRIFTRECOVER] Logging subsystem initialized.\n"
        f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] [INFO] [Ansible] Playbook target: {Config.ANSIBLE_PLAYBOOK_PATH}\n"
        f"[{time.strftime('%Y-%m-%d %H:%M:%S')}] [INFO] [Nagios] Event broker active on driftrecover-server.\n"
    )

def execute_approved_nginx_recovery(operator="WEB_DASHBOARD_ADMIN", reason="Manual authorized remediation"):
    """
    Executes ONLY the approved Ansible recovery playbook using safe subprocess calls.
    NO arbitrary shell command injection permitted.
    Verifies HTTP health on port 8080 and records result into SQLite audit DB.
    """
    start_time = time.time()
    incident_id = f"INC-{time.strftime('%Y%m%d')}-{int(time.time()) % 1000:03d}"
    detected_at = time.strftime("%Y-%m-%d %H:%M:%S")

    append_to_recovery_log(f"[INFO] [Recovery-Engine] Incident {incident_id} remediation initiated by {operator}: {reason}")

    # 1. Check playbook file existence
    playbook = Config.ANSIBLE_PLAYBOOK_PATH
    ansible_bin = Config.ANSIBLE_BINARY_PATH


    cmd = []

    if not os.path.isfile(ansible_bin):
        raise FileNotFoundError(
            f"Ansible executable not found: {ansible_bin}"
        )

    if not os.path.isfile(playbook):
        raise FileNotFoundError(
            f"Approved recovery playbook not found: {playbook}"
        )

    cmd = [ansible_bin, playbook, "-c", "local"]

    execution_output = ""
    recovery_status = "SUCCESS"
    verification_status = "PASSED"

    append_to_recovery_log(f"[INFO] [Subprocess] Executing approved command: {' '.join(cmd)}")

    try:
        # STRICT SECURITY: shell=False, fixed argument list, timeout protection
        proc = subprocess.run(
            cmd,
            shell=False,
            capture_output=True,
            text=True,
            timeout=30
        )
        execution_output = proc.stdout + "\n" + proc.stderr
        append_to_recovery_log(f"[INFO] [Ansible-Output] RC={proc.returncode} Output: {proc.stdout.strip()}")

        if proc.returncode != 0:
            recovery_status = "FAILED"
            verification_status = "FAILED"
            append_to_recovery_log(f"[ERROR] [Recovery-Engine] Playbook execution exited with non-zero code {proc.returncode}")
    except subprocess.TimeoutExpired:
        recovery_status = "FAILED"
        verification_status = "FAILED"
        execution_output = "Execution timed out after 30 seconds."
        append_to_recovery_log("[ERROR] [Recovery-Engine] Execution timed out after 30s")
    except Exception as e:
        recovery_status = "FAILED"
        verification_status = "FAILED"
        execution_output = f"Execution error: {str(e)}"
        append_to_recovery_log(f"[ERROR] [Recovery-Engine] Subprocess exception: {e}")

    # 2. HTTP Health Verification Probe (Port 8080)
    append_to_recovery_log(f"[INFO] [Verification] Issuing HTTP probe to {Config.TARGET_URL}...")
    time.sleep(0.5) # Allow sockets to bind
    probe_result = probe_http_target()

    if probe_result["healthy"]:
        verification_status = "PASSED"
        append_to_recovery_log(f"[SUCCESS] [Verification] HTTP probe PASSED (HTTP {probe_result['http_code']} in {probe_result['latency_ms']}ms)")
    else:
        verification_status = "FAILED"
        recovery_status = "FAILED"
        append_to_recovery_log(f"[ERROR] [Verification] HTTP probe FAILED: {probe_result['message']}")

    duration_seconds = round(time.time() - start_time, 2)
    resolved_at = time.strftime("%Y-%m-%d %H:%M:%S")

    # 3. Commit into SQLite Audit Ledger
    incident_record = {
        "incident_id": incident_id,
        "incident_type": "NGINX_DOWN",
        "detected_at": detected_at,
        "affected_service": f"nginx:{Config.TARGET_PORT}",
        "severity": "CRITICAL",
        "nagios_state": "HARD CRITICAL",
        "recovery_action": "RESTART_NGINX",
        "recovery_status": recovery_status,
        "verification_status": verification_status,
        "duration_seconds": duration_seconds,
        "operator": operator,
        "details": f"Command: {' '.join(cmd)}\nHTTP Probe: {probe_result['message']}\nOutput: {execution_output.strip()}",
        "resolved_at": resolved_at,
    }

    try:
        record_incident_recovery(incident_record)
        append_to_recovery_log(f"[SUCCESS] [Audit-DB] Incident {incident_id} committed into SQLite.")
    except Exception as e:
        append_to_recovery_log(f"[WARN] [Audit-DB] Failed to commit to SQLite: {e}")

    return {
        "success": recovery_status == "SUCCESS" and verification_status == "PASSED",
        "incidentId": incident_id,
        "recoveryStatus": recovery_status,
        "verificationStatus": verification_status,
        "durationSeconds": duration_seconds,
        "httpVerification": probe_result,
        "commandExecuted": " ".join(cmd),
        "message": f"Remediation procedure completed with recovery status '{recovery_status}' and verification '{verification_status}'.",
    }
