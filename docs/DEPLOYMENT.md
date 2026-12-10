# Vultr deployment

The hosted deployment is a single Docker Compose stack on the Vultr Ubuntu instance:

- Caddy terminates public HTTPS and renews certificates.
- Nginx serves the React/Vite build and proxies `/api/*` to Flask on the private Compose network. Browser requests stay same-origin, so session and CSRF cookies work without CORS.
- Flask/Gunicorn serves the API.
- PostgreSQL stores the application data on the instance or attached block storage.

The stack is defined in `compose.vultr.yaml` and `deploy/vultr/`. It does not require Vercel or Neon. PostgreSQL and Flask ports are not published publicly.

## 1. Prepare the server

1. Add an SSH key to Vultr and connect with `ssh root@108.61.251.176`. Keep the generated root password private; do not paste it into chat or commit it.
2. Point a DNS `A` record for a domain you control to `108.61.251.176`. Set `SITE_ADDRESS` to that hostname. Caddy can use a local CA certificate for an IP, but other devices will not trust it; a public hostname is required for browser-trusted HTTPS and secure login cookies. See [Caddy's certificate requirements](https://caddyserver.com/docs/automatic-https#hostname-requirements).
3. In the Vultr firewall and Ubuntu firewall, allow SSH (22) from your IP and HTTP/HTTPS (80/443) publicly. Do not open PostgreSQL (5432) or Flask (8000). See [Vultr's firewall guide](https://docs.vultr.com/products/compute/instances/cloud-compute/networking/enable-firewall).
4. Install Docker Engine and its Compose plugin using [Docker's Ubuntu guide](https://docs.docker.com/engine/install/ubuntu/). The OS version in the instance notes is inconsistent (`26.10` and `26.1` were both given), so confirm the actual release with `cat /etc/os-release` and use that release's codename in Docker's apt repository steps.
5. If you use the 1 TB block volume, attach and mount it before starting this stack. Confirm the device identifier and that it has no needed data before formatting anything. The default `DATA_DIR` uses the OS disk; change it to the mounted volume path to keep Postgres data there.
6. Clone this repository to the server, for example `/opt/propmanager`.

## 2. Configure and start

From the repository root on the server:

```sh
cp deploy/vultr/.env.example deploy/vultr/.env
openssl rand -hex 32
```

Edit `deploy/vultr/.env`:

- Set `SITE_ADDRESS` to your DNS hostname (not the IP address).
- Replace `POSTGRES_PASSWORD` with the random output from `openssl`.
- If using the block volume, set `DATA_DIR` to its persistent mount point.

Keep this file private. It is ignored by Git. Start the stack:

```sh
docker compose --env-file deploy/vultr/.env -f compose.vultr.yaml up -d --build
docker compose --env-file deploy/vultr/.env -f compose.vultr.yaml ps
docker compose --env-file deploy/vultr/.env -f compose.vultr.yaml logs -f api caddy
```

Once DNS points to the server and ports 80/443 are reachable, Caddy will request a trusted certificate. Check the API and database:

```sh
curl https://YOUR_DOMAIN/api/health/ready
```

Expected response: `{"status":"ready"}`. The schema is created automatically. Register owner/renter accounts through the site. Create a broker account on the server:

```sh
docker compose --env-file deploy/vultr/.env -f compose.vultr.yaml exec api flask --app backend.app create-broker
```

Do not run `seed-demo` against real user data; it creates accounts with a documented demo password.

## 3. Data and updates

If you want to move records from Neon, export with `pg_dump` and restore into Vultr before the API container handles any requests. This is a separate migration step; deploying this stack does not copy Neon data. Keep Neon untouched until row counts and sign-in, listings, applications and issue workflows have been checked against the copy.

Run the PostgreSQL service first so the target database exists, but do not start the API yet:

```sh
docker compose --env-file deploy/vultr/.env -f compose.vultr.yaml up -d db
```

On a machine with the Neon connection string available as `NEON_DATABASE_URL`, export the database and securely copy the dump to the server:

```sh
pg_dump "$NEON_DATABASE_URL" --no-owner --no-acl --format=plain > propmanager-neon.sql
scp propmanager-neon.sql root@108.61.251.176:/opt/propmanager-neon.sql
```

On the Vultr server, from the repository root, import into the empty target database before bringing up the full stack:

```sh
docker compose --env-file deploy/vultr/.env -f compose.vultr.yaml exec -T db sh -c 'psql -U "$POSTGRES_USER" -d "$POSTGRES_DB"' < /opt/propmanager-neon.sql
docker compose --env-file deploy/vultr/.env -f compose.vultr.yaml up -d --build
```

Never paste the Neon connection string into chat or commit it. Keep the dump private and delete the temporary server copy after verifying the restore.

Take a database backup before each update. Run the provided script:

```sh
bash deploy/vultr/backup-db.sh
```

The script keeps timestamped copies for 30 days on the configured data volume. Copy backups off-instance too. For a daily cron job, run `crontab -e` as root and add (adjust the repository path):

```cron
0 2 * * * cd /opt/propmanager && bash deploy/vultr/backup-db.sh >> /var/log/propmanager-backup.log 2>&1
```

Then update and rebuild:

```sh
git pull --ff-only
docker compose --env-file deploy/vultr/.env -f compose.vultr.yaml up -d --build
```

Copy backups off the Vultr instance and test restores. Backups contain personal data and password hashes; restrict access and encrypt off-host copies. The app's `backup` and `restore` CLI commands are SQLite-only; use `pg_dump` and `pg_restore` for this deployment.

## Configuration details

- The Compose `DATABASE_URL` includes `sslmode=disable` only for traffic on the private Docker network. The database port is not published to the host or internet. Browser traffic uses HTTPS at Caddy, and `COOKIE_SECURE=true` remains enabled.
- The web container proxies `/api/` without changing the URL, so login and API calls share the public hostname and session cookies.
- Ticket photos are URL references in this MVP; the app does not upload binary photos to disk or object storage.
- Neon data is not copied by deployment. Perform and verify a database migration separately before retiring Neon.
