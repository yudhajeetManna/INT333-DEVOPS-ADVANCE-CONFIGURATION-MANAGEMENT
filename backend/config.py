import os
from dotenv import load_dotenv

load_dotenv()

class Config:
    HOST = os.getenv("FLASK_HOST", "0.0.0.0")
    PORT = int(os.getenv("FLASK_PORT", 5000))
    DEBUG = os.getenv("FLASK_DEBUG", "false").lower() == "true"

    # Security
    API_KEY = os.getenv("DRIFTRECOVER_API_KEY", "")

    # Allow-listed recovery actions
    ALLOWED_RECOVERY_ACTIONS = {
        "RESTART_NGINX",
    }

    # Paths
    DB_PATH = os.getenv("DRIFTRECOVER_DB_PATH", "/var/lib/driftrecover/incidents.db")
    LOG_PATH = os.getenv("DRIFTRECOVER_LOG_PATH", "/var/log/driftrecover/recovery.log")
    NAGIOS_STATUS_PATH = os.getenv("NAGIOS_STATUS_PATH", "/usr/local/nagios/var/status.dat")
    PUPPET_SUMMARY_PATHS = [
        os.getenv("PUPPET_SUMMARY_PATH", "/opt/puppetlabs/puppet/cache/state/last_run_summary.yaml"),
        os.getenv("PUPPET_ALT_SUMMARY_PATH", "/var/lib/puppet/state/last_run_summary.yaml"),
    ]
    ANSIBLE_PLAYBOOK_PATH = os.getenv("ANSIBLE_PLAYBOOK_PATH", "/home/yudha/backend/playbooks/recover_nginx.yml")
    ANSIBLE_BINARY_PATH = os.getenv("ANSIBLE_BINARY_PATH", "/usr/bin/ansible-playbook")

    # Monitored Service
    TARGET_HOST = os.getenv("MONITORED_HOST", "127.0.0.1")
    TARGET_PORT = int(os.getenv("MONITORED_PORT", 8080))
    TARGET_URL = os.getenv("MONITORED_URL", "http://127.0.0.1:8080")
