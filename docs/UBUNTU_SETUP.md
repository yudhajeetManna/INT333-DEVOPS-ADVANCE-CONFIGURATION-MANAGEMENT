# DRIFTRECOVER - Ubuntu Server Setup & VMware Integration Guide

This guide describes how to run and integrate the **DRIFTRECOVER** backend and infrastructure components on your Ubuntu Server VM running in VMware Workstation / Player.

---

## 1. VMware Networking Setup

To allow your Windows host to communicate with your Ubuntu VM:

1. Open VMware and select your Ubuntu VM settings.
2. In **Network Adapter**, choose either:
   - **Bridged**: Recommended if your host is on a home/office Wi-Fi/LAN. The VM gets its own IP on your local subnet (e.g., `192.168.1.150`).
   - **NAT**: Recommended if Bridged is restricted. The VM uses VMware's virtual adapter (e.g., `192.168.159.128`).
3. Inside Ubuntu, run:
   ```bash
   ip -br a
   ```
   Note the IP assigned to your interface (`ens33`, `eth0`, etc.). For example: `192.168.1.150`.
4. From Windows Command Prompt / PowerShell, verify connectivity:
   ```powershell
   ping 192.168.1.150
   ```

---

## 2. Ubuntu Prerequisites Installation

On your Ubuntu VM, ensure Python 3, pip, SQLite3, and Curl are installed:

```bash
sudo apt update
sudo apt install -y python3 python3-pip python3-venv sqlite3 curl
```

Ensure your existing stack is running:
- **Nagios Core 4.5.14** (`systemctl status nagios`)
- **Nginx** running on port 8080 (`curl -I http://127.0.0.1:8080`)
- **Puppet Agent** (`puppet --version`)
- **Ansible** (`ansible --version`)

---

## 3. Deploying the DRIFTRECOVER Backend

1. Create target directories on Ubuntu:
   ```bash
   sudo mkdir -p /opt/driftrecover/backend
   sudo mkdir -p /opt/driftrecover/playbooks
   sudo mkdir -p /var/lib/driftrecover
   sudo mkdir -p /var/log/driftrecover
   ```

2. Copy the `backend/` folder contents from your Windows project to `/opt/driftrecover/backend`:
   ```bash
   # You can use SCP, Shared Folders, or Git:
   scp -r backend/* user@<UBUNTU_VM_IP>:/opt/driftrecover/backend/
   ```

3. Copy the approved Ansible recovery playbook:
   ```bash
   sudo cp /opt/driftrecover/backend/playbooks/recover_nginx.yml /opt/driftrecover/playbooks/recover_nginx.yml
   ```

4. Create Python virtual environment and install packages:
   ```bash
   cd /opt/driftrecover/backend
   python3 -m venv venv
   source venv/bin/activate
   pip install -r requirements.txt
   ```

5. Initialize SQLite Audit Database:
   ```bash
   python3 database/init_db.py
   # Output should confirm: Successfully seeded incident records at /var/lib/driftrecover/incidents.db
   ```

6. Configure permissions:
   ```bash
   sudo chmod -R 755 /opt/driftrecover
   sudo chmod -R 777 /var/lib/driftrecover
   sudo chmod -R 777 /var/log/driftrecover
   ```

---

## 4. Ubuntu Firewall Configuration

Allow incoming traffic from Windows on port 5000 (Backend API) and port 8080 (Nginx):

```bash
sudo ufw allow 5000/tcp comment "DRIFTRECOVER Backend API"
sudo ufw allow 8080/tcp comment "Monitored Nginx Web Server"
sudo ufw reload
```

---

## 5. Running the Backend Service

### Option A: Manual Test Run
```bash
cd /opt/driftrecover/backend
source venv/bin/activate
python3 app.py
```
You should see:
```
Starting DRIFTRECOVER Backend on 0.0.0.0:5000
 * Running on all addresses (0.0.0.0:5000)
```

From Windows, test with browser or curl:
```powershell
curl http://<UBUNTU_VM_IP>:5000/api/health
```

### Option B: Systemd Daemon (Recommended)
Install the systemd unit file to keep the backend running permanently:

```bash
sudo cp /opt/driftrecover/backend/systemd/driftrecover-api.service /etc/systemd/system/
sudo systemctl daemon-reload
sudo systemctl enable --now driftrecover-api.service
sudo systemctl status driftrecover-api.service
```

---

## 6. Nagios Core 4.5.14 Event Handler Integration

To hook Nagios directly into the automated remediation workflow:

1. Copy the event handler script:
   ```bash
   sudo cp /opt/driftrecover/backend/event_handlers/handle_nginx_failure.sh /usr/local/nagios/libexec/eventhandlers/handle_nginx_down.sh
   sudo chmod +x /usr/local/nagios/libexec/eventhandlers/handle_nginx_down.sh
   ```

2. In your Nagios configuration (e.g. `/usr/local/nagios/etc/objects/commands.cfg`), add:
   ```nagios
   define command {
       command_name    handle-nginx-down
       command_line    /usr/local/nagios/libexec/eventhandlers/handle_nginx_down.sh $SERVICESTATE$ $SERVICESTATETYPE$ $SERVICEATTEMPT$
   }
   ```

3. In your service definition monitoring Nginx:
   ```nagios
   define service {
       use                     generic-service
       host_name               driftrecover-server
       service_description     HTTP-8080
       check_command           check_http!-p 8080
       event_handler_enabled   1
       event_handler           handle-nginx-down
   }
   ```

4. Verify syntax and reload Nagios:
   ```bash
   /usr/local/nagios/bin/nagios -v /usr/local/nagios/etc/nagios.cfg
   sudo systemctl reload nagios
   ```

---

## 7. Connecting Frontend from Windows

1. In `frontend/.env` on Windows:
   ```env
   VITE_API_BASE_URL=http://<UBUNTU_VM_IP>:5000
   VITE_NAGIOS_URL=http://<UBUNTU_VM_IP>/nagios
   VITE_DEFAULT_DEMO_MODE=false
   ```
2. Start the Vite development server on Windows:
   ```powershell
   cd frontend
   npm run dev
   ```
3. Open `http://localhost:3000` in your Windows browser.
4. Go to **Settings**, verify the Ubuntu VM IP, and click **Test Ping**. Once connected, toggle Demo Mode to OFF to stream real live data!
