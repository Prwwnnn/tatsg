# CI/CD for CityGigs: GitHub Actions → AWS EC2

**What you get:** every `git push` to `main` is tested automatically, and if the tests pass, the new version goes live on your EC2 server in about 2 minutes. Pull requests are tested but never deployed.

```
git push ──► GitHub Actions
               ├─ test:   install, lint, build        (every push + pull request)
               └─ deploy: rsync code to EC2, run deploy/setup.sh   (push to main only, after test passes)
```

Prerequisite: the first manual deployment from `DEPLOY-EC2.md` already works (the server has Node, nginx, Docker, and `~/citygigs/backend/.env`).

---

## Step 1. Create a dedicated deploy key

Use a new key just for the pipeline, so you can revoke it without touching your own access. On your PC (PowerShell):

```powershell
ssh-keygen -t ed25519 -f $HOME\.ssh\citygigs-deploy -N '""' -C "github-actions"
```

This makes two files: `citygigs-deploy` (private) and `citygigs-deploy.pub` (public).

## Step 2. Authorise the key on the server

Print the public key and copy the whole line:

```powershell
Get-Content $HOME\.ssh\citygigs-deploy.pub
```

SSH into the server (as in the first guide) and append it:

```bash
echo "PASTE_THE_PUBLIC_KEY_LINE_HERE" >> ~/.ssh/authorized_keys
```

Test it from your PC. It should log you in without the old `.pem`:

```powershell
ssh -i $HOME\.ssh\citygigs-deploy ubuntu@YOUR_EC2_IP
```

## Step 3. Let GitHub reach port 22

GitHub's runners connect from changing IP addresses, so "SSH from My IP" will block them. In EC2 → Security Groups → your group → Inbound rules, set **SSH (22)** to source `0.0.0.0/0`.

This is acceptable because password login is off on EC2 and only keys work, but it does expose the port to scanners. Tighter options if you want them later: add the key-only restriction `PasswordAuthentication no` (already the Ubuntu AMI default), or switch to AWS Systems Manager instead of SSH.

## Step 4. Put the project on GitHub

The workflow lives at `.github/workflows/deploy.yml` at the **top of the repo** (GitHub ignores workflows anywhere else) and works on the `citygigs/` subfolder. From the repo root:

```powershell
git add .
git status
```

Check the list: there must be **no** `.env`, `.pem` or `node_modules`. Then:

```powershell
git commit -m "Add CI/CD pipeline"
```

Don't push yet. Do step 5 first, otherwise the first run fails for lack of secrets.

## Step 5. Add the secrets in GitHub

Repository → **Settings → Secrets and variables → Actions → New repository secret**. Add three:

| Name | Value |
|---|---|
| `EC2_HOST` | the server's public IP (use the Elastic IP, or it breaks when the instance restarts) |
| `EC2_USER` | `ubuntu` |
| `EC2_SSH_KEY` | the **entire** contents of `citygigs-deploy` (the private file), including the `-----BEGIN` and `-----END` lines. Get it with `Get-Content $HOME\.ssh\citygigs-deploy -Raw` |

Never commit the private key or paste it anywhere else.

## Step 6. Push and watch it run

```powershell
git push -u origin main
```

(Git will ask you to sign in to GitHub in the browser.) Open the repo's **Actions** tab and click the running workflow. You'll see the `test` job, then the `deploy` job. When both are green, open `http://YOUR_EC2_IP`.

## Step 7. Use it day to day

```powershell
git checkout -b my-change        # work on a branch
# ...edit code...
git add . ; git commit -m "Describe the change"
git push -u origin my-change     # opens a PR on GitHub: tests run, nothing deploys
```

Merge the pull request on GitHub → the merge is a push to `main` → it deploys automatically.

**Make it safer (recommended):** Settings → Branches → add a rule for `main` → *Require status checks to pass* → pick `test`. Then broken code can't be merged at all.

---

## How the pieces work

- **`test` job** installs dependencies from the lock files, lints and builds the frontend, and syntax-checks the backend. Add real tests later by adding an `npm test` line.
- **`deploy` job** copies the repo to `~/citygigs` on the server with `rsync`, then runs the same `deploy/setup.sh` you ran by hand. It skips `.env`, so your JWT secret, admin password and database stay untouched.
- **`concurrency: production`** queues deploys so two pushes in a row can't run `setup.sh` at the same time.
- **Re-running `setup.sh` is safe:** `npm run seed` only adds sample events if the database has none, so real data isn't overwritten.

## Troubleshooting

| Symptom | Cause / fix |
|---|---|
| `Permission denied (publickey)` | Public key not in `authorized_keys`, or `EC2_SSH_KEY` is missing the BEGIN/END lines or has extra spaces |
| `Connection timed out` | Port 22 is still limited to your IP (step 3), or `EC2_HOST` is an old IP |
| `test` fails on lint | Run `npm run lint` in `frontend/` on your PC and fix what it prints |
| Deploy green but site unchanged | Hard-refresh the browser; on the server, run `sudo journalctl -u citygigs-api -n 50` |
| Out of memory during deploy | Use `t3.small`; on micro instances the swap file from `setup.sh` helps but is slow |

## Rolling back

Revert the bad commit and push; the pipeline redeploys the previous code:

```powershell
git revert HEAD
git push
```

Seeds and schema changes aren't rolled back by this. For database safety, take a backup first (command in `DEPLOY-EC2.md`).
