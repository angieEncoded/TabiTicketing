# TabiTicketing (formerly TabiCRM)

A lightweight help desk and ticketing system designed for speed and ease of use. Limited bloat, just the stuff.

It started as a rewrite of my Python Django capstone project from school.

**What's inside:** customers, contacts, servers and virtual machines, equipment, licenses, tickets with comments and time tracking, projects, on-site visits, a knowledge base with a rich text editor, user logins, and API keys for automations.

**Built with:**

| Part | Technology |
|---|---|
| Frontend | React 19, React Router 7, Bootstrap 5, Vite 8, Lexical (knowledge base editor), TanStack Table |
| Backend | Node.js, Express 5, Sequelize 6 |
| Database | MariaDB 10.11 |

---

## Contents

1. [How the pieces fit together](#how-the-pieces-fit-together)
2. [Run it on your own computer (development)](#run-it-on-your-own-computer-development)
3. [Set up a live server (production)](#set-up-a-live-server-production)
4. [Optional: manage the server with Webmin](#optional-manage-the-server-with-webmin)
5. [Updating a live server](#updating-a-live-server)
6. [Backups](#backups)
7. [Admin scripts](#admin-scripts)
8. [Troubleshooting](#troubleshooting)

---

## How the pieces fit together

```
TabiTicketing/
├── src/                React frontend (the pages you see in the browser)
├── backend/
│   ├── app.js          Express server: the API under /api, and the built frontend on a live server
│   ├── models/         Database tables, defined with Sequelize
│   ├── routes/         API endpoints
│   ├── migrations/     Changes to existing tables, run automatically at startup
│   ├── scripts/        Command line tools (create an admin, reset a password, API keys)
│   └── .env            Your settings and passwords (you create this; it is never committed)
└── vite.config.js      Frontend dev server settings
```

**In development** you run two programs: the backend on port 8080, and the Vite dev server on port 3000. You browse to port 3000. Vite reloads the page as you edit, and it passes anything under `/api` to the backend.

**On a live server** you build the frontend once. The backend then serves both the pages and the API from one port, and you run a single program.

The database tables are created automatically the first time the backend starts. You only create an empty database and a database user.

---

## Run it on your own computer (development)

### 1. Install the prerequisites

- **Node.js**, the current LTS version (26 or newer), from <https://nodejs.org>. It comes with `npm`.
- **MariaDB** 10.11 or newer, from <https://mariadb.org/download>. While installing, you'll set a password for the database `root` user. Write it down; you need it in step 4.
- **Git**, from <https://git-scm.com>.

To check that they're installed, open a terminal (on Windows, use PowerShell or Git Bash) and run:

```bash
node -v
npm -v
git --version
```

Each one should print a version number.

### 2. Get the code

If you forked the project on GitHub, use your fork's address instead.

```bash
git clone https://github.com/angieEncoded/TabiTicketing.git
cd TabiTicketing
```

### 3. Install the packages

The frontend and the backend each have their own packages:

```bash
npm install
cd backend
npm install
cd ..
```

### 4. Create the database

Open the MariaDB command line as `root` and enter the root password from step 1:

```bash
mariadb -u root -p
```

On Windows, if `mariadb` isn't found, open **MariaDB Client** from the Start menu instead.

Then run these lines. Pick your own password in place of `choose-a-password`:

```sql
CREATE DATABASE tabiticketing CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'tabi'@'localhost' IDENTIFIED BY 'choose-a-password';
GRANT ALL PRIVILEGES ON tabiticketing.* TO 'tabi'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

### 5. Create your settings file

The backend reads its settings from `backend/.env`. Copy the example file:

```bash
cd backend
cp .env.example .env
```

On Windows PowerShell, `cp` also works. In Command Prompt, use `copy .env.example .env`.

Open `backend/.env` in a text editor and fill it in:

| Setting | Development value |
|---|---|
| `INDEV` | `true` |
| `DBHOST` | `localhost` |
| `DBUSER` | `tabi` |
| `DBNAME` | `tabiticketing` |
| `DBPASS` | the password you chose in step 4 |
| `SESSION_SECRET` | a long random string; see below |

Leave the rest blank. To make a `SESSION_SECRET`, run this and paste its output after the `=`:

```bash
node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"
```

> `.env` holds passwords. It is listed in `.gitignore`, so Git won't commit it. Keep it that way.

### 6. Start the backend

Still in the `backend` folder:

```bash
npm run dev
```

You should see `http fired up on *:8080 (development)`. The first start also creates all the database tables. `npm run dev` restarts the server whenever you save a backend file. Leave this terminal open.

### 7. Create your first login

Open a **second** terminal, go to the `backend` folder, and run:

```bash
node scripts/create-admin.js
```

It asks for an email, your name, and a password (at least 12 characters). This becomes the System Administrator account.

Add everyone else in the app, under **Users** in the sidebar. Managers and System Administrators can change anything. Anyone ticked as a **Technician** can add and change records. Customer Support and Office accounts without that tick can only view. System Administrators and managers can add, edit, deactivate and reactivate accounts and reset passwords; only a System Administrator can create or change another System Administrator. A password set for someone else is temporary: they choose their own at next sign in.

**Optional: add demo data.** A new install has no customers or tickets. To fill it with made-up ones you can click around in, run:

```bash
node scripts/seed-demo.js
```

This adds 5 fictional customers with contacts, addresses and equipment, 12 tickets with comments and time entries, 3 knowledge base articles, 8 vendors, servers with virtual machines, and 3 demo technicians. The technicians can't log in. To test paging, searching and reports with much more, use `node scripts/seed-demo.js --bulk` instead: it also adds 55 customers, 450 tickets spread over six months and 45 non-billable calls.

When you're done exploring, remove the demo data with the command below. Your own records stay, except anything you added to a demo customer or ticket, which goes with it.

```bash
node scripts/seed-demo.js --remove
```

### 8. Start the frontend

In the second terminal, go back to the project folder and start Vite:

```bash
cd ..
npm run dev
```

Open <http://localhost:3000> and log in with the account from step 7.

### Day to day

You need two terminals each time: `npm run dev` in `backend/`, and `npm run dev` in the project folder.

---

## Set up a live server (production)

This guide sets up a live copy on its own **Ubuntu Server 24.04 LTS** machine, either a virtual machine or a physical one. The setup looks like this:

```
browser ──HTTPS──▶ reverse proxy ──HTTP──▶ Ubuntu server :8080 ──▶ MariaDB
                   (handles the certificate)  (this app)
```

TabiTicketing itself only speaks plain HTTP. A **reverse proxy** sits in front of it, holds the HTTPS certificate, and passes requests along. This guide covers two kinds: the one built into a Synology NAS, and nginx, which you can run on the same Ubuntu server. Login cookies are only sent over HTTPS on a live server, so the proxy is required.

> **Keep it off the open internet** unless you have a reason not to. A help desk system holds customer details. Making it reachable only from your own network or over a VPN is the safest setup. This guide assumes that, and the firewall rules in step 7 do that.

The example values below are placeholders. Swap in your own:

| Example | Meaning |
|---|---|
| `192.168.1.20` | the Ubuntu server's address |
| `192.168.1.10` | the reverse proxy's address (if the proxy runs on the Ubuntu server itself, skip it) |
| `help.example.com` | the name people type into the browser |

Run each command on the Ubuntu server, logged in as a user who can use `sudo`.

### 1. Update the server

```bash
sudo apt update && sudo apt full-upgrade -y
```

Reboot if it asks you to.

### 2. Install Node.js, MariaDB and Git

Ubuntu's own Node.js is too old, so get the current LTS release from NodeSource:

```bash
curl -fsSL https://deb.nodesource.com/setup_lts.x | sudo -E bash -
sudo apt install -y nodejs mariadb-server git
node -v
```

Ubuntu 24.04's MariaDB package is version 10.11, which is the version this app is developed on.

Then secure MariaDB:

```bash
sudo mariadb-secure-installation
```

Accept the defaults: keep unix socket login for root, remove the anonymous users, disallow remote root login, and remove the test database.

### 3. Create the database

```bash
sudo mariadb
```

Use a **new, strong password** here. Don't reuse your development password.

```sql
CREATE DATABASE tabiticketing CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'tabi'@'localhost' IDENTIFIED BY 'a-strong-new-password';
GRANT ALL PRIVILEGES ON tabiticketing.* TO 'tabi'@'localhost';
FLUSH PRIVILEGES;
EXIT;
```

If you pick your own database or user name, change it **everywhere it appears**: the user name in both the `CREATE USER` and `GRANT` lines, and the database name in both the `CREATE DATABASE` and `GRANT` lines. Then use the same names for `DBUSER` and `DBNAME` in step 6. If a name is left over from the example, the user can log in but can't use the database (error 1044).

### 4. Create an account for the app, and get the code

The app runs as its own `tabi` system user, which has no password and can't log in. If the app is ever compromised, it can only touch its own files.

```bash
sudo useradd --system --home-dir /opt/tabiticketing --shell /usr/sbin/nologin tabi
sudo mkdir -p /opt/tabiticketing
sudo chown tabi:tabi /opt/tabiticketing
sudo -u tabi git clone https://github.com/angieEncoded/TabiTicketing.git /opt/tabiticketing/app
```

### 5. Install packages and build the frontend

```bash
cd /opt/tabiticketing/app
sudo -u tabi npm ci
sudo -u tabi npm run build:server
cd backend
sudo -u tabi npm ci --omit=dev
```

`npm run build:server` builds the React pages into `backend/client`, where the backend serves them from.

### 6. Create the settings file

```bash
sudo -u tabi cp .env.example .env
sudo chmod 600 .env
sudo -u tabi nano .env
```

Fill it in for production:

| Setting | Live value |
|---|---|
| `INDEV` | leave **blank**. This turns on production mode: secure cookies, no automatic table changes, no error details shown to users. |
| `DBHOST` / `DBUSER` / `DBNAME` | `localhost` / `tabi` / `tabiticketing` |
| `DBPASS` | the password from step 3 |
| `SESSION_SECRET` | a **new** random string; generate it with the `node -e ...` command from the development section |
| `PORT` | `8080` |
| `HOST` | leave blank |
| `TRUST_PROXY` | the reverse proxy's address, for example `192.168.1.10`. If nginx runs on this same server, use `loopback`. |
| `UPLOADS_DIR` | leave blank. Uploaded files go to `backend/uploads`. |
| `UPLOAD_MAX_MB` | the largest file users can upload, in megabytes. Leave blank for 25. Raise it if your team takes high resolution photos of sites and equipment, and raise the reverse proxy's limit to match (step 10). |

In `nano`, save with `Ctrl+O`, `Enter`, then exit with `Ctrl+X`.

`TRUST_PROXY` matters. It tells the app which machine is allowed to say "this visitor came in over HTTPS". If it's wrong, logins silently fail. See [Troubleshooting](#troubleshooting).

### 7. Run it as a service

A systemd service starts the app at boot and restarts it if it crashes. Create the service file:

```bash
sudo nano /etc/systemd/system/tabiticketing.service
```

Paste this in:

```ini
[Unit]
Description=TabiTicketing help desk
After=network-online.target mariadb.service
Wants=network-online.target
Requires=mariadb.service

[Service]
Type=simple
User=tabi
Group=tabi
WorkingDirectory=/opt/tabiticketing/app/backend
ExecStart=/usr/bin/node app.js
Restart=on-failure
RestartSec=5
Environment=NODE_ENV=production

# Hardening: the app can only write inside its own folder
NoNewPrivileges=true
PrivateTmp=true
ProtectSystem=full
ProtectHome=true

[Install]
WantedBy=multi-user.target
```

Start it, and set it to start at boot:

```bash
sudo systemctl daemon-reload
sudo systemctl enable --now tabiticketing
sudo systemctl status tabiticketing
```

The status should say **active (running)**. To see what the app prints, run:

```bash
sudo journalctl -u tabiticketing -f
```

Press `Ctrl+C` to stop watching.

### 8. Turn on the firewall

The firewall should allow two things: SSH, so you don't lock yourself out, and port 8080 **only from the reverse proxy**.

Ubuntu comes with **ufw**, a simple firewall. Many people prefer **firewalld**, which is the standard on Red Hat-style systems and has zones and "rich rules" for finer control. Either works. **Use one, not both**: they manage the same underlying rules and will fight each other.

#### Option A: ufw (already installed)

```bash
sudo ufw allow OpenSSH
sudo ufw allow from 192.168.1.10 to any port 8080 proto tcp
sudo ufw enable
sudo ufw status
```

If nginx runs on this same server, allow ports 80 and 443 instead of 8080: `sudo ufw allow "Nginx Full"`. Port 8080 then only needs to be reachable from the server itself, and it already is.

#### Option B: firewalld

Turn off ufw first, then install firewalld and start it at boot:

```bash
sudo ufw disable
sudo apt install -y firewalld
sudo systemctl enable --now firewalld
```

firewalld starts with the `public` zone, which already allows SSH, so your session stays connected. Make sure SSH is allowed, then add a **rich rule** that lets only the proxy reach port 8080:

```bash
sudo firewall-cmd --permanent --add-service=ssh
sudo firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="192.168.1.10" port port="8080" protocol="tcp" accept'
sudo firewall-cmd --reload
sudo firewall-cmd --list-all
```

`--list-all` should show `ssh` under services, and your rule under rich rules.

- `--permanent` saves a rule so it survives a reboot, but it only takes effect after `--reload`. Without `--permanent`, a rule works right away but is gone after the next reload or reboot.
- If nginx runs on this same server, allow web traffic instead of the 8080 rule: `sudo firewall-cmd --permanent --add-service=http --add-service=https`, then `sudo firewall-cmd --reload`.
- To remove a rule, run the same command with `--remove-` in place of `--add-`, then reload.

### 9. Create the first admin account

```bash
cd /opt/tabiticketing/app/backend
sudo -u tabi node scripts/create-admin.js
```

### 10. Set up the reverse proxy

Pick the option that matches your setup.

#### Option A: Synology NAS

1. **Control Panel → Login Portal → Advanced → Reverse Proxy → Create.**
2. **Source:** protocol `HTTPS`, hostname `help.example.com`, port `443`. Tick **Enable HSTS**.
3. **Destination:** protocol `HTTP`, hostname `192.168.1.20` (the Ubuntu server), port `8080`.
4. On the **Custom Header** tab, click **Create → Custom** and add the header `X-Forwarded-Proto` with the value `https`.
5. Save. Then, under **Control Panel → Security → Certificate**, make sure a certificate covers `help.example.com` and is assigned to this reverse proxy entry.
6. To limit who can connect: **Control Panel → Login Portal → Advanced → Access Control Profile**. Create a profile that allows your local network (for example `192.168.1.0/24`) and your VPN range, and denies everything else. Then select it on the reverse proxy entry.

`TRUST_PROXY` in `.env` must be the **NAS's** address.

#### Option B: nginx on the same Ubuntu server

```bash
sudo apt install -y nginx
sudo nano /etc/nginx/sites-available/tabiticketing
```

```nginx
server {
    listen 443 ssl;
    server_name help.example.com;

    ssl_certificate     /etc/ssl/certs/tabiticketing.crt;
    ssl_certificate_key /etc/ssl/private/tabiticketing.key;

    client_max_body_size 26m;   # a little above UPLOAD_MAX_MB, to leave room for the form fields

    location / {
        proxy_pass http://127.0.0.1:8080;
        proxy_set_header Host              $host;
        proxy_set_header X-Forwarded-For   $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}

server {
    listen 80;
    server_name help.example.com;
    return 301 https://$host$request_uri;
}
```

```bash
sudo ln -s /etc/nginx/sites-available/tabiticketing /etc/nginx/sites-enabled/
sudo nginx -t && sudo systemctl reload nginx
```

Set `TRUST_PROXY=loopback` and `HOST=127.0.0.1` in `.env`, then run `sudo systemctl restart tabiticketing`.

For the certificate: if the server is reachable from the internet, use Let's Encrypt (`sudo apt install certbot python3-certbot-nginx`, then `sudo certbot --nginx`). On a private network, use a certificate from your own certificate authority or from your router or NAS.

**Settings page:** managers and sysadmins can brand the site as their own and set the largest upload allowed. The company name takes the place of "TabiTicketing" and heads the billable hours report, and the logo replaces TabiTicketing's own in the header, on the sign in page and in the browser tab (or give the tab its own icon). Because the sign in page shows them, the name, logo and tab icon can be seen without logging in. Anyone who can edit records can change what the drop-down lists offer (equipment types and makes, software vendors, address types, picture locations, salutations, and ticket statuses and types; Open, Closed and Non-billable Call are built in). Pictures can be uploaded several at once and filtered by location; a new location can be added while uploading. A saved picture's title, location and notes can be edited, as can a customer's contacts, equipment and licenses.

**Notifications:** a technician is told when a ticket is assigned to them, when someone comments on one of their tickets, and when a new ticket arrives that nobody is assigned to (which they can turn off on their Profile page). The bell in the top bar lists them. For Windows pop-ups, each person clicks **Turn on pop-ups** once on each computer. Pop-ups need HTTPS (or localhost) and TabiTicketing open in a tab, which may be in the background or minimized. If your browser puts idle tabs to sleep, add the site to its list of exceptions (in Edge: **Settings → System and performance → Never put these sites to sleep**). Email is not connected yet: `backend/util/mailer.js` is where a way of sending it plugs in.

**Upload size:** the app refuses files bigger than `UPLOAD_MAX_MB` (25 MB unless you change it), or than the limit saved on the Settings page, which takes its place. The upload forms show the limit and catch an oversized file before sending it. A reverse proxy has a limit of its own, which must be at least as large. With nginx, it's the `client_max_body_size` line. If you raise `UPLOAD_MAX_MB` and big uploads then fail with a message about the reverse proxy, the proxy's limit is the one to raise.

#### Can people inside your network reach the name?

If `help.example.com` points to your **public** address but the server is only reachable inside your network, browsers on your network need a way to reach it. Either your router has to support "NAT loopback" (also called hairpinning), or you add a local DNS entry in your router, Pi-hole or similar that points `help.example.com` at the proxy's local address.

### 11. Check that it works

From a computer on your network, open:

```
https://help.example.com/api/health
```

You should see:

```json
{"status":200,"message":"ok","https":true,"mode":"production"}
```

- `"https": true` means the proxy and `TRUST_PROXY` are set up correctly, and logins will work.
- `"https": false` means login will fail. See [Troubleshooting](#troubleshooting).
- `"mode": "production"` means `INDEV` is blank, as it should be.

Then open `https://help.example.com` and log in with the account from step 9.

---

## Optional: manage the server with Webmin

[Webmin](https://webmin.com) is a web page for running a Linux server: services, logs, users, packages, firewall rules and more, without memorizing commands. It's handy alongside the command line, not a replacement for it.

> Webmin has **full control of the server**: anyone who signs in can do anything root can. Only allow it from your own network, never from the internet, and turn on two-factor authentication (step 4).

### 1. Install it

Webmin's own setup script adds their package repository, so `apt upgrade` keeps Webmin updated along with everything else:

```bash
curl -o webmin-setup-repo.sh https://raw.githubusercontent.com/webmin/webmin/master/webmin-setup-repo.sh
sudo sh webmin-setup-repo.sh
sudo apt-get install webmin --install-recommends
```

You can open `webmin-setup-repo.sh` in a text editor and read it before running it. It's good practice with any script from the internet. If these commands ever stop working, the current ones are at <https://webmin.com/download/>.

### 2. Open its port, for your network only

Webmin listens on port **10000**. Allow it only from your local network; change `192.168.1.0/24` to match yours.

With firewalld:

```bash
sudo firewall-cmd --permanent --add-rich-rule='rule family="ipv4" source address="192.168.1.0/24" port port="10000" protocol="tcp" accept'
sudo firewall-cmd --reload
```

With ufw:

```bash
sudo ufw allow from 192.168.1.0/24 to any port 10000 proto tcp
```

### 3. Sign in

Browse to `https://192.168.1.20:10000`, using your server's address. Webmin uses a self-signed certificate, so the browser warns that the connection isn't trusted the first time. That's expected on your own network: continue to the site.

Sign in with your own admin account, the one you use with `sudo`. Ubuntu disables the `root` account, so there's no root password to use. Don't use `tabi` either; it can't sign in, by design.

**Getting rid of the certificate warning:** Webmin has its own certificate authority, under **Webmin Configuration → SSL Encryption**. You can use it to sign a certificate for the server, then install the authority's certificate on your computers (or push it to a fleet of them), and browsers will trust Webmin without the warning.

### 4. Turn on two-factor authentication

1. Open the **Webmin Configuration** module and click **Two-Factor Authentication**. Choose **Google Authenticator**, which works with any authenticator app, then click **Save**.
2. Open the **Webmin Users** module and click the **Two-Factor Authentication** button. Let Webmin generate a secret, then click **Enroll For Two-Factor Authentication**.
3. Scan the QR code it shows with your authenticator app. From then on, signing in asks for the 6-digit code as well as your password.

### Useful places for TabiTicketing

- **System → Bootup and Shutdown:** find `tabiticketing.service` to start, stop or restart the app.
- **System → System Logs:** read the app's messages (the same ones `journalctl -u tabiticketing` shows).
- **Networking → FirewallD** (or **Linux Firewall** for ufw): view and change firewall rules.
- **System → Software Package Updates:** install Ubuntu updates.

---

## Updating a live server

```bash
cd /opt/tabiticketing/app
sudo -u tabi git pull
sudo -u tabi npm ci
sudo -u tabi npm run build:server
cd backend
sudo -u tabi npm ci --omit=dev
sudo systemctl restart tabiticketing
```

The backend applies any new database migrations when it starts. Take a [backup](#backups) before updating.

---

## Backups

Three things need backing up:

1. **The database:** everything except files.
2. **`backend/uploads`:** pictures, license files and the company logo.
3. **`backend/.env`:** keep a copy somewhere safe and private, such as a password manager. Without `DBPASS` you can't reach your data, and a new `SESSION_SECRET` only logs everyone out.

A simple nightly backup script that keeps 14 days of copies:

```bash
sudo mkdir -p /var/backups/tabiticketing
sudo nano /usr/local/sbin/tabiticketing-backup
```

```bash
#!/bin/sh
set -e
DEST=/var/backups/tabiticketing
STAMP=$(date +%F)
mariadb-dump --single-transaction --routines tabiticketing | gzip > "$DEST/db-$STAMP.sql.gz"
tar -czf "$DEST/uploads-$STAMP.tar.gz" -C /opt/tabiticketing/app/backend uploads 2>/dev/null || true
find "$DEST" -type f -mtime +14 -delete
```

```bash
sudo chmod 700 /usr/local/sbin/tabiticketing-backup
sudo /usr/local/sbin/tabiticketing-backup        # run once to test it
ls -lh /var/backups/tabiticketing
echo "30 2 * * * root /usr/local/sbin/tabiticketing-backup" | sudo tee /etc/cron.d/tabiticketing-backup
```

This runs every night at 2:30. **Copy `/var/backups/tabiticketing` to another machine**, such as a NAS share or cloud storage. A backup that lives only on the same server is lost along with the server.

To restore the database from a backup:

```bash
gunzip -c /var/backups/tabiticketing/db-2026-01-31.sql.gz | sudo mariadb tabiticketing
```

---

## Admin scripts

Run these from the `backend` folder. On a live server, prefix them with `sudo -u tabi`.

| Command | What it does |
|---|---|
| `node scripts/create-admin.js` | Creates a System Administrator, or makes an existing user one and sets their password. |
| `node scripts/set-password.js` | Sets a new password for any user and logs them out everywhere. Use it when someone is locked out. |
| `node scripts/seed-demo.js` | Adds made-up demo customers, tickets, articles and vendors. Add `--bulk` for a few thousand rows, `--vendors` for only the vendors, or `--remove` to take them out again. |
| `node scripts/api-keys.js create` | Creates an API key so another program can use the API. The key is shown **once**; save it right away. |
| `node scripts/api-keys.js list` | Lists keys, their scopes and when each was last used. |
| `node scripts/api-keys.js revoke <prefix>` | Turns off a key immediately. |

**About API keys:** a key acts as a user, and its **scopes** limit which parts of the API it can reach. For example, a key with the `knowledge-base` scope can only read and write knowledge base articles. Give each key the fewest scopes it needs. Programs send the key in a header: `Authorization: Bearer <key>`. The database stores only a fingerprint of each key, so a lost key can't be recovered. Revoke it and create a new one.

---

## Troubleshooting

**The backend stops with "SESSION_SECRET must be set"**
`backend/.env` is missing, or `SESSION_SECRET` is empty or shorter than 32 characters. Generate one with the command in development step 5.

**"Access denied for user 'tabi'@'localhost' (using password: YES)"** (error 1045)
The login itself failed: `DBUSER` or `DBPASS` in `.env` doesn't match the database user you created. Check for typos and extra spaces.

**"Access denied for user 'tabi'@'localhost' to database 'tabiticketing'"** (error 1044)
The login worked, but that user has no permission on the database. Usually the `GRANT` line named a different user or database than the ones you created. Fix it with `sudo mariadb`:

```sql
SHOW GRANTS FOR 'tabi'@'localhost';
GRANT ALL PRIVILEGES ON tabiticketing.* TO 'tabi'@'localhost';
FLUSH PRIVILEGES;
```

Use your own user and database names. Then run `sudo systemctl restart tabiticketing`.

**"Unknown database"**
The `DBNAME` in `.env` doesn't match the name you used in `CREATE DATABASE`.

**"Port 8080 is already in use" (EADDRINUSE)**
Another copy of the backend is still running. Close it, or set a different `PORT` in `.env`. In development, if you change `PORT`, start the frontend with `API_PROXY_TARGET=http://localhost:<port> npm run dev`.

**Login on the live server goes back to the login page, with no error**
The browser didn't keep the login cookie, because the app thinks the connection isn't HTTPS. Open `/api/health`. If it shows `"https": false`:
- Make sure you're browsing to `https://`, not `http://`.
- Check that `TRUST_PROXY` is the proxy's address, as the app sees it.
- Check that the proxy sends `X-Forwarded-Proto` (the Synology custom header, or the nginx line).
- After changing `.env`, run `sudo systemctl restart tabiticketing`.

The service log also prints a warning for each login that arrives without HTTPS.

**"That file is larger than the 25 MB upload limit"**
The file is over the limit. Either shrink the file, or raise the limit on the Settings page (or `UPLOAD_MAX_MB` in `.env`, then restart the backend). On a live server, also raise the reverse proxy's limit.

**"Too many login attempts"**
After 10 failed logins in 15 minutes, from one address or for one email, logins are paused for 15 minutes. Wait, or restart the backend to clear the pause. If someone has forgotten their password, use `set-password.js`.

**Development login doesn't work, but the live one does (or the other way round)**
Development needs `INDEV=true`, because it runs over plain HTTP. The live server needs `INDEV` blank, because it runs behind HTTPS.

**Where are the logs?**
- Live: `sudo journalctl -u tabiticketing`.
- Detailed logs, in both setups: `backend/logs/`.

---

## License

See [LICENSE](LICENSE).

## Thanks

TanStack Table is hands down the best table library out there.
