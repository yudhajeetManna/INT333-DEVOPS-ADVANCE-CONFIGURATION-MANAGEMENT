#!/bin/bash
# ==============================================================================
# DRIFTRECOVER - Nagios Core 4.5.14 Event Handler for Nginx Service
# Location: /usr/local/nagios/libexec/eventhandlers/handle_nginx_down.sh
#
# Arguments passed by Nagios macro definition:
#   $1 = $SERVICESTATE$      (OK, WARNING, UNKNOWN, CRITICAL)
#   $2 = $SERVICESTATETYPE$  (SOFT, HARD)
#   $3 = $SERVICEATTEMPT$    (e.g., 1, 2, 3)
# ==============================================================================

SERVICESTATE="$1"
STATETYPE="$2"
ATTEMPT="$3"

LOGFILE="/var/log/driftrecover/recovery.log"
DB_PATH="/var/lib/driftrecover/incidents.db"
PLAYBOOK="/opt/driftrecover/playbooks/recover_nginx.yml"

mkdir -p /var/log/driftrecover
mkdir -p /var/lib/driftrecover

log_msg() {
    echo "[$(date '+%Y-%m-%d %H:%M:%S')] $1" >> "$LOGFILE"
}

log_msg "[INFO] [Nagios-Event-Handler] Triggered with state: ${SERVICESTATE}, type: ${STATETYPE}, attempt: ${ATTEMPT}"

# Only intervene when Nagios reaches HARD state failure
case "$SERVICESTATE" in
    CRITICAL)
        case "$STATETYPE" in
            HARD)
                log_msg "[WARN] [Nagios-Event-Handler] Service entered HARD CRITICAL state (Attempt ${ATTEMPT}). Initiating remediation."

                START_TIME=$(date +%s%N)
                INCIDENT_ID="INC-$(date '+%Y%m%d')-$((100 + RANDOM % 900))"
                DETECTED_AT=$(date '+%Y-%m-%d %H:%M:%S')

                # Execute approved Ansible playbook
                if [ -f "$PLAYBOOK" ]; then
                    log_msg "[INFO] [Ansible] Executing approved playbook: $PLAYBOOK"
                    PLAYBOOK_OUT=$(/usr/bin/ansible-playbook "$PLAYBOOK" -c local 2>&1)
                    PLAYBOOK_RC=$?
                else
                    log_msg "[WARN] [Fallback] Playbook not found at $PLAYBOOK. Executing systemctl restart nginx."
                    PLAYBOOK_OUT=$(systemctl restart nginx 2>&1)
                    PLAYBOOK_RC=$?
                fi

                # HTTP Health verification
                HTTP_CODE=$(curl -s -o /dev/null -w "%{http_code}" --connect-timeout 5 http://127.0.0.1:8080/)
                END_TIME=$(date +%s%N)
                DURATION=$(awk -v s="$START_TIME" -v e="$END_TIME" 'BEGIN { printf "%.2f", (e - s) / 1000000000 }')
                RESOLVED_AT=$(date '+%Y-%m-%d %H:%M:%S')

                if [ "$HTTP_CODE" = "200" ] && [ "$PLAYBOOK_RC" -eq 0 ]; then
                    REC_STATUS="SUCCESS"
                    VER_STATUS="PASSED"
                    log_msg "[SUCCESS] [Verification] Recovery PASSED. HTTP 200 OK verified in ${DURATION}s."
                else
                    REC_STATUS="FAILED"
                    VER_STATUS="FAILED"
                    log_msg "[ERROR] [Verification] Recovery FAILED. HTTP Code: ${HTTP_CODE}, Playbook RC: ${PLAYBOOK_RC}."
                fi

                # Commit audit record into SQLite
                if command -v sqlite3 >/dev/null 2>&1 && [ -f "$DB_PATH" ]; then
                    sqlite3 "$DB_PATH" <<EOF
INSERT INTO incidents (
    incident_id, incident_type, detected_at, affected_service,
    severity, nagios_state, recovery_action, recovery_status,
    verification_status, duration_seconds, operator, details, resolved_at
) VALUES (
    '$INCIDENT_ID', 'NGINX_DOWN', '$DETECTED_AT', 'nginx:8080',
    'CRITICAL', 'HARD CRITICAL', 'RESTART_NGINX', '$REC_STATUS',
    '$VER_STATUS', $DURATION, 'NAGIOS_EVENT_HANDLER',
    'Automated Nagios trigger. HTTP probe returned code $HTTP_CODE.', '$RESOLVED_AT'
);
EOF
                    log_msg "[SUCCESS] [Audit-DB] Recorded incident $INCIDENT_ID into SQLite."
                fi
                ;;
            SOFT)
                log_msg "[INFO] [Nagios-Event-Handler] State is SOFT CRITICAL (Attempt ${ATTEMPT}). Waiting for retry checks..."
                ;;
        esac
        ;;
    OK)
        log_msg "[INFO] [Nagios-Event-Handler] Service is in OK state. No remediation needed."
        ;;
    *)
        log_msg "[INFO] [Nagios-Event-Handler] Unhandled state: ${SERVICESTATE} (${STATETYPE})"
        ;;
esac

exit 0
