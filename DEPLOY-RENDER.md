# Deploy on Render FREE — simple steps

Your code is ready. Render needs your code on **GitHub** first.

> ⚠️ Free plan truth: website sleeps after ~15 minutes with no visitor.
> First visitor waits ~30–60 seconds. This is normal on free.
> New products/photos added from Admin may delete after restart on free.
> Demo products (in code) will always come back.

---

## PART 1 — Put code on GitHub (one time)

1. Go to github.com → Login → New repository
2. Name: `glow-world` → Create repository
3. Open Terminal on your Mac and copy-paste these lines
   (change YOURNAME):

```bash
cd /Users/nouman/Downloads/neon-shop-copy
git init
git add .
git commit -m "Glow World website"
git branch -M main
git remote add origin https://github.com/YOURNAME/glow-world.git
git push -u origin main
```

GitHub will ask username + password/token. Use a GitHub Personal Token if password fails.

> ✅ `.gitignore` already stops these going to GitHub:
> `node_modules`, `client/dist`, `.env` (your secrets). Safe.

---

## PART 2 — Create service on Render

1. Go to render.com → Sign up / Login with GitHub
2. Button: **New +** → **Web Service**
3. Connect repository: `glow-world`
4. Fill exactly like this:

| Field | Value |
|---|---|
| Name | `glow-world` |
| Region | Singapore (near India) |
| Branch | `main` |
| Runtime | Node |
| **Build Command** | `cd client && npm install --include=dev && npm run build && cd ../server && npm install` |
| **Start Command** | `node server/index.js` |
| Plan | **Free** |

5. Click **Create Web Service**
6. Wait 3–5 minutes. Green **Live** = success 🎉
7. Your link: `https://glow-world-xxxx.onrender.com`

> Also works with Blueprint: New + → Blueprint, Render reads `render.yaml` automatically.

---

## PART 3 — Add secret passwords (very important)

Render → your service → **Environment** → **Add Environment Variable**

Add one by one:

| Key | Value (your own) |
|---|---|
| `NODE_ENV` | `production` |
| `ADMIN_USER` | e.g. `admin` |
| `ADMIN_PASS` | strong password — write it safely, you need it for Admin login |
| `JWT_SECRET` | long random letters, 32+ characters. Example pattern: mix letters + numbers |
| `SMTP_USER` | your Gmail id (for enquiry email) |
| `SMTP_PASS` | Gmail **App Password** (Google → Security → 2-Step ON → App passwords) |
| `NOTIFY_TO` | Gmail id where enquiries should come |
| `RESEND_API_KEY` | **Required on Render FREE for enquiry mail** — see "Enquiry mail (SMTP)" below. Gmail SMTP alone will fail on free. |

❌ Do **NOT** add `PORT`. Render gives PORT automatically.
❌ Do **NOT** put these passwords in GitHub/code.

After adding, go **Manual Deploy → Deploy latest commit**.

### Enquiry mail (SMTP) — important Render free limit

Render **free** web services cannot send on SMTP ports 25/465/587 — and Gmail
only offers 465/587. So with only `SMTP_USER`/`SMTP_PASS` set, enquiry mail
fails on Render free (browser shows 500 on `/api/contact`; Render Logs show
a socket error) even though the same Gmail works on your laptop. Two fixes:

1. **Free (recommended): Resend over HTTPS** — 1) Sign up at
   https://resend.com with the same Gmail as `NOTIFY_TO`. 2) **API Keys →
   Create API Key** (copy the `re_...` key). 3) In Render add env var
   `RESEND_API_KEY` = that key → **Manual Deploy**. No domain needed: the
   default sender can deliver to your own Resend account email, which is
   where enquiries go. Later you can verify your own domain and set
   `RESEND_FROM` to mail other addresses too.
2. **Paid:** upgrade the service to any paid plan — then Gmail SMTP
   (465/587) works again with just `SMTP_USER`/`SMTP_PASS`.

Code supports both automatically: `RESEND_API_KEY` set → HTTPS mail;
otherwise SMTP (`SMTP_HOST`/`SMTP_PORT`/`SMTP_SECURE` optionally override
the Gmail defaults; spaces in the Gmail app password are stripped).

---

## PART 4 — Test your live website

1. Open your `*.onrender.com` link
2. See Glow World homepage + 3 demo products + footer at bottom
3. Test Enquire form (needs SMTP_PASS correct, else email fails)
4. Test Admin: open link + `/#admin` → login with ADMIN_USER / ADMIN_PASS

---

## Free plan limits (remember)

- Sleep after idle, slow first load — normal free behaviour
- ~750 free hours/month — sleeping saves hours
- Files on server are temporary → for permanent products use the free
  database + photos in PART 5 below (code is already ready).

---

## PART 5 — Permanent products: Neon database + Cloudinary photos (FREE)

Code supports both. Without keys, it uses local files (temporary on Render).
With keys, products save forever. No code change needed — only add keys.

### A) Neon database (free Postgres)
1. https://neon.tech → Sign up (free) → Create project `glow-world`
2. Dashboard shows **Connection string** — copy it. Looks like:
   `postgresql://user:pass@ep-xxxx.aws.neon.tech/neondb?sslmode=require`
3. Paste in Render env var `DATABASE_URL` (and locally in `server/.env`)

> Supabase also works the same way (Project → Settings → Database → connection string).

### B) Cloudinary photos (free)
1. https://cloudinary.com → Sign up (free) → Dashboard
2. Copy 3 things: **Cloud name**, **API Key**, **API Secret**
3. Paste in Render env vars (and locally in `server/.env`):
   `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

### C) Turn ON
1. Push latest code to GitHub (`git add . && git commit ... && git push`)
2. Render → Environment → add the 4 keys above → **Manual Deploy**
3. First start: server auto-creates `products` table and copies the
   3 demo products into Neon. Photos you add from Admin go to Cloudinary.
4. Now products/photos survive sleep, restart and redeploy ✔️

Local laptop: put the same 4 keys in `server/.env`, restart server
(`Ctrl+C`, then `npm start` in `server/` — run `npm install` once first
for the new `pg` + `cloudinary` packages).

## Update website later

```bash
git add .
git commit -m "update"
git push
```

Render auto-deploys new code in 2–3 minutes. Done.





Your code is ready for deploy ✅ All keys are set in your local .env. Just follow these 3 parts in order:
PART 1 — Upload code to GitHub
1. Go to github.com → Login → New repository
2. Name: glow-world → Create repository
3. Open Terminal and copy-paste (change YOURNAME):
cd /Users/nouman/Downloads/neon-shop-copy
git init
git add .
git commit -m "Glow World website"
git branch -M main
git remote add origin https://github.com/YOURNAME/glow-world.git
git push -u origin main
✔️ Safe: .env passwords, node_modules, and build files will not go to GitHub (ready .gitignore).
PART 2 — Create on Render (Free)
1. render.com → Login with GitHub → New + → Web Service
2. Connect repo: glow-world
3. Fill exactly this:
Setting	Value
Name	glow-world
Region	Singapore
Branch	main
Runtime	Node
Build Command	cd client && npm install --include=dev && npm run build && cd ../server && npm install
Start Command	node server/index.js
Plan	Free
4. Click Create Web Service
PART 3 — Add passwords in Render
Render → your service → Environment → Add Environment Variable
Add these (same values as your local server/.env file):
NODE_ENV = production
ADMIN_USER = ...
ADMIN_PASS = ...
JWT_SECRET =...
SMTP_USER = ...
SMTP_PASS = ...        (Gmail App Password, 16 letters, no spaces)
NOTIFY_TO = ...
DATABASE_URL = ...     (from Neon)
CLOUDINARY_CLOUD_NAME = ...
CLOUDINARY_API_KEY = ...
CLOUDINARY_API_SECRET = ...
❌ Do NOT add PORT. Render gives it automatically.
Then: Manual Deploy → Deploy latest commit → wait 3–5 minutes → green Live 🎉
Your link: https://glow-world-xxxx.onrender.com
Test after deploy
1. Open your link — products should load from Neon database (same as local) ✔️
2. Admin: yourlink.onrender.com/#admin → login → add product with photo ✔️
3. Test Enquire form — email should arrive ✔️
Remember (Free plan)
- Site  = ...
sleeps after ~15 min idle; first opening takes 30–60 seconds. Normal.
- Products/photos are now permanent (Neon + Cloudinary) ✔️
Full guide is also saved in DEPLOY-RENDER.md in your project.
After deploy, send me your onrender.com link (no passwords!) and I'll check it live for you.
Build · Muse Ember 1.1 Free · 10.9s · 352.8 tok/s