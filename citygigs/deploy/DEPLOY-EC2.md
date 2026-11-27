# Deploy CityGigs to AWS EC2

Everything runs on one EC2 server: nginx serves the React site and forwards `/api` to Express, and MongoDB runs in Docker on the same machine.

```
browser ──► nginx :80 ──► /            React build (/var/www/citygigs)
                     └──► /api/...     Express :8000 ──► MongoDB :27017 (localhost only)
```

## 1. Launch the instance (AWS console)

EC2 → **Launch instance**:

| Setting | Value |
|---|---|
| Name | `citygigs` |
| AMI | **Ubuntu Server 24.04 LTS** |
| Instance type | `t3.small` (recommended) or `t2.micro`/`t3.micro` (free tier; the script adds swap) |
| Key pair | Create new → `citygigs-key`, type RSA, format **.pem** → it downloads. Keep it safe. |
| Network → Security group | Allow **SSH (22) from My IP**, and **HTTP (80) from Anywhere** |
| Storage | 20 GB gp3 |

Click **Launch**, open the instance, and copy its **Public IPv4 address**.

> The public IP changes if you stop and start the instance. To keep it fixed, go to EC2 → **Elastic IPs** → Allocate → Associate it with the instance.

## 2. Upload the project (from your PC, PowerShell)

Move the key somewhere fixed and lock its permissions (ssh refuses keys other users can read):

```powershell
mkdir $HOME\.ssh -Force; Move-Item $HOME\Downloads\citygigs-key.pem $HOME\.ssh\
icacls $HOME\.ssh\citygigs-key.pem /inheritance:r /grant:r "$($env:USERNAME):R"
```

Copy the package to the server (replace `1.2.3.4` with your IP):

```powershell
scp -i $HOME\.ssh\citygigs-key.pem "C:\Users\Hp\Desktop\MERN ASTACK\citygigs-deploy.tar.gz" ubuntu@1.2.3.4:~
```

## 3. Install and start (on the server)

```powershell
ssh -i $HOME\.ssh\citygigs-key.pem ubuntu@1.2.3.4
```

Then, inside the server:

```bash
tar -xzf citygigs-deploy.tar.gz
cd citygigs
bash deploy/setup.sh
```

This takes 3–5 minutes the first time. It installs Node 22, nginx and Docker, starts MongoDB, creates `backend/.env` with a random JWT secret and **a random admin password**, seeds the sample events, starts the API as a service, builds the site, and configures nginx.

When it prints `Done. Open http://...`, open that address in your browser.

**Admin password:** `cat ~/citygigs/backend/.env`

## Updating after you change code

On your PC, rebuild the package:

```powershell
cd "C:\Users\Hp\Desktop\MERN ASTACK"; tar --exclude=node_modules --exclude=dist --exclude=.env -czf citygigs-deploy.tar.gz citygigs
```

Upload it with the same `scp` command, then on the server:

```bash
tar -xzf citygigs-deploy.tar.gz && cd citygigs && bash deploy/setup.sh
```

Your `.env` and database are kept: the archive doesn't contain `.env`, and the data lives in a Docker volume.

## Useful commands (on the server)

| What | Command |
|---|---|
| API logs | `sudo journalctl -u citygigs-api -f` |
| Restart API | `sudo systemctl restart citygigs-api` |
| nginx errors | `sudo tail -f /var/log/nginx/error.log` |
| Database shell | `sudo docker exec -it citygigs-mongo mongosh citygigs` |
| Back up the database | `sudo docker exec citygigs-mongo mongodump --archive --db citygigs > backup.archive` |

## Optional: domain + HTTPS

1. At your domain registrar, add an **A record** pointing to the Elastic IP.
2. In the security group, also allow **HTTPS (443)** from Anywhere.
3. On the server:
   ```bash
   sudo sed -i 's/server_name _;/server_name yourdomain.com;/' /etc/nginx/sites-available/citygigs && sudo systemctl reload nginx
   sudo apt-get install -y certbot python3-certbot-nginx
   sudo certbot --nginx -d yourdomain.com
   sed -i 's#^CLIENT_URL=.*#CLIENT_URL=https://yourdomain.com#' ~/citygigs/backend/.env && sudo systemctl restart citygigs-api
   ```
   Also change `server_name _;` in `deploy/nginx.conf` on your PC, or the next update will reset it.
