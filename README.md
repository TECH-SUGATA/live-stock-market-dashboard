<div align="center">

<br />

<img src="frontend/public/favicon.svg" alt="StockVision logo" width="84" height="84" />

# StockVision

### A premium market-intelligence dashboard for stocks and crypto

Compare stocks side by side, screen the market, read the heatmap, set price alerts that reach your browser, sign in with Google and install it on your phone like an app. All of it syncs across your devices.

<br />

[![Live demo](https://img.shields.io/badge/%E2%9A%A1%20Live%20demo-Open%20the%20app-6366F1?style=for-the-badge&labelColor=0B1020)](https://live-stock-market-dashboard-app.vercel.app/)
[![API health](https://img.shields.io/badge/API-Health%20check-10B981?style=for-the-badge&labelColor=0B1020)](https://live-stock-market-dashboard.onrender.com/api/health)
[![License: MIT](https://img.shields.io/badge/License-MIT-F59E0B?style=for-the-badge&labelColor=0B1020)](LICENSE)

![React](https://img.shields.io/badge/React_18-20232A?style=flat-square&logo=react&logoColor=61DAFB)
![Vite](https://img.shields.io/badge/Vite_5-20232A?style=flat-square&logo=vite&logoColor=A78BFA)
![Tailwind](https://img.shields.io/badge/Tailwind_3-20232A?style=flat-square&logo=tailwindcss&logoColor=38BDF8)
![Framer Motion](https://img.shields.io/badge/Framer_Motion-20232A?style=flat-square&logo=framer&logoColor=white)
![Flask](https://img.shields.io/badge/Flask_3-20232A?style=flat-square&logo=flask&logoColor=white)
![SQLAlchemy](https://img.shields.io/badge/SQLAlchemy_2-20232A?style=flat-square&logo=sqlalchemy&logoColor=red)
![Turso](https://img.shields.io/badge/Turso-20232A?style=flat-square&logo=turso&logoColor=4FF8D2)
![Firebase](https://img.shields.io/badge/Firebase-20232A?style=flat-square&logo=firebase&logoColor=FFCA28)
![Vercel](https://img.shields.io/badge/Vercel-20232A?style=flat-square&logo=vercel&logoColor=white)
![Render](https://img.shields.io/badge/Render-20232A?style=flat-square&logo=render&logoColor=46E3B7)

<br />

<img src="docs/screenshots/dashboard.jpg" alt="StockVision dashboard" width="900" />

<sub>Screenshots use the app's built-in demo data, which is labelled with a "Demo data" badge in the UI.</sub>

</div>

<br />

---

## Contents

[Why StockVision](#why-stockvision) · [Features](#features) · [Tour](#tour) · [On your phone](#on-your-phone) · [Architecture](#architecture) · [Tech stack](#tech-stack) · [Quick start](#quick-start) · [Configuration](#configuration) · [Deploy](#deploy) · [API](#api-reference) · [Security](#security) · [Testing](#testing) · [Roadmap](#roadmap) · [Author](#author)

---

## Why StockVision

Most hobby dashboards are a pretty chart on top of fake numbers. StockVision is built the other way round: a real product shape with the unglamorous parts done properly.

- **Honest data.** Quotes come from Finnhub and crypto from CoinGecko, cached on the server. If a provider is unavailable, the app falls back to saved or simulated data and says so with a visible **Live data** / **Demo data** badge. It never passes demo numbers off as real ones.
- **Real accounts.** Email and password or Google sign-in, with httpOnly cookie sessions. Your watchlist and alerts follow you to any device.
- **Alerts that find you.** Price alerts are evaluated on the server and delivered as browser push notifications, even when the tab is closed.
- **Data that survives.** The database is hosted [Turso](https://turso.tech) (libSQL), so a redeploy never wipes users.
- **Fast to use.** Press <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd> anywhere to find a stock, jump to a page or add to your watchlist.

---

## Features

| | Feature | What you get |
|---|---|---|
| 🔎 | **Command palette** | <kbd>Ctrl/⌘ K</kbd> search by symbol, name or sector. Jump to any page, compare, or add to your watchlist without touching the mouse. |
| ⚖️ | **Compare** | Up to 3 stocks side by side: performance chart rebased to 0%, a fundamentals table that highlights the best value in each row, and a shareable URL (`/compare?symbols=AAPL,MSFT,NVDA`). |
| 🧮 | **Screener** | Filter by sector, market cap, P/E, dividend yield and daily movers. Sortable columns, and one-click add to watchlist. |
| 🟩 | **Market heatmap** | Sector-grouped tiles sized by market cap and coloured by today's move, with a market-breadth summary. Click a tile to compare. |
| 🔔 | **Price alerts** | "Above" or "below" targets, stored on your account. Checked on the server and delivered as in-app toasts and browser push notifications. |
| ₿ | **Crypto** | Top 25 coins from CoinGecko with market cap, volume, 24h and 7d change, and sparklines. If the server can't reach CoinGecko, the browser asks it directly, then shows the last saved prices with their time. |
| ⭐ | **Watchlist & portfolio** | Holdings with cost basis and P&L. Your watchlist is synced to your account, with optimistic updates. |
| 🔐 | **Google sign-in** | Firebase Authentication, verified on the server. An existing account with the same verified email is linked automatically. |
| 📱 | **Mobile app layout** | On phones: an app header, a bottom tab bar (Home, Markets, Compare, Watchlist, More) and a teal theme. Desktop keeps the sidebar layout. |
| ⬇️ | **Installable** | Add it to your home screen with the **Install app** button. The app shell also opens when you are offline. |
| 🔑 | **Forgot password** | Prove the email is yours with Google or a one-time email link, then set a new password. |
| ♾️ | **Stays signed in** | 30-day sessions that renew on each visit, with patient retries while a sleeping server wakes up. |
| 👤 | **About & Developer pages** | What the app does, who built it, the stack and links. |

> **Good to know.** Price *history* charts are simulated, because Finnhub's candle endpoint is a paid feature. The **StockVision score** on the Compare page is a transparent, rule-based heuristic, not financial advice. The **Analytics** page shows illustrative sample metrics.

---

## Tour

<table>
  <tr>
    <td width="50%"><img src="docs/screenshots/compare.jpg" alt="Compare view" /><br /><sub><b>Compare</b>: rebased performance and a metrics table for up to three stocks.</sub></td>
    <td width="50%"><img src="docs/screenshots/heatmap.jpg" alt="Market heatmap" /><br /><sub><b>Heatmap</b>: tile size is market cap, colour is today's move.</sub></td>
  </tr>
  <tr>
    <td width="50%"><img src="docs/screenshots/screener.jpg" alt="Stock screener" /><br /><sub><b>Screener</b>: filter and sort the whole universe.</sub></td>
    <td width="50%"><img src="docs/screenshots/command-palette.jpg" alt="Command palette" /><br /><sub><b>Command palette</b>: <kbd>Ctrl/⌘ K</kbd> from anywhere.</sub></td>
  </tr>
  <tr>
    <td colspan="2" align="center"><img src="docs/screenshots/login.jpg" alt="Login page with Google sign-in" width="75%" /><br /><sub><b>Sign in</b>: email and password, or Continue with Google.</sub></td>
  </tr>
</table>

---

## On your phone

<table>
  <tr>
    <td width="33%" align="center"><img src="docs/screenshots/mobile-home.jpg" alt="Home screen on a phone" width="260" /><br /><sub><b>Home</b> with the bottom tab bar</sub></td>
    <td width="33%" align="center"><img src="docs/screenshots/mobile-more.jpg" alt="More panel on a phone" width="260" /><br /><sub><b>More</b>: every other page, plus Install</sub></td>
    <td width="33%" align="center"><img src="docs/screenshots/mobile-login.jpg" alt="Login on a phone" width="260" /><br /><sub><b>Sign in</b>, with forgot password</sub></td>
  </tr>
</table>

**Install it:** open the [live app](https://live-stock-market-dashboard-app.vercel.app/) on your phone and tap **Install app**. On iPhone, use Safari's **Share → Add to Home Screen**.

---

## Architecture

```mermaid
flowchart LR
    subgraph Browser
        UI["React SPA<br/>(Vite, Tailwind, Recharts)"]
        SW["Service worker<br/>(push, offline shell)"]
    end

    subgraph Vercel
        CDN["Static hosting<br/>+ /api rewrite"]
    end

    subgraph Render
        API["Flask API<br/>JWT cookies, rate limits, TTL cache"]
    end

    DB[("Turso<br/>libSQL over HTTPS")]
    FH["Finnhub<br/>quotes, fundamentals"]
    CG["CoinGecko<br/>crypto markets"]
    FB["Firebase<br/>Auth + Cloud Messaging"]
    CRON["cron-job.org<br/>every 5 min"]

    UI --> CDN
    CDN -- "/api/*" --> API
    API --> DB
    API --> FH
    API --> CG
    UI -- "Google popup" --> FB
    UI -- "ID token" --> API
    API -- "verify token<br/>send push" --> FB
    FB -. push .-> SW
    CRON -- "POST /api/alerts/check" --> API
```

**Sign-in with Google.** The browser opens the Firebase popup and gets an ID token. It sends the token to `POST /api/auth/google`, and the server verifies the signature, audience and issuer. It then issues the same httpOnly session cookie used for password login, and the Firebase client session is signed out immediately. There is only ever one session system to reason about.

**Alerts.** A free cron job calls `POST /api/alerts/check` every 5 minutes, protected by a shared secret. The server compares live quotes with every active alert, marks the ones that fired, and sends a push through the FCM HTTP v1 API. Because Render's free tier sleeps, the cron ping also keeps the API awake.

**Database.** Turso's official Python driver is a native extension that crashed on Render's free instances. StockVision ships its own small pure-Python driver and SQLAlchemy dialect ([`backend/libsql_http.py`](backend/libsql_http.py)) that talks to Turso over HTTPS, so there is nothing native to break. It is tested against a fake Turso server in CI-style unit tests.

---

## Tech stack

| Layer | Technology |
|---|---|
| **Frontend** | React 18, Vite 5, Tailwind CSS 3, Framer Motion, Recharts, Axios, React Router 6, react-hot-toast, lucide-react |
| **Backend** | Python 3.11, Flask 3, SQLAlchemy 2, Flask-JWT-Extended, Flask-Bcrypt, Flask-Limiter, Flask-CORS, Gunicorn |
| **Data** | Turso (libSQL) in production, SQLite locally. Finnhub and CoinGecko with server-side TTL caching. |
| **Identity & push** | Firebase Authentication (Google) and Firebase Cloud Messaging (web push), loaded lazily so the base bundle stays small |
| **Hosting** | Vercel (frontend + `/api` rewrite), Render (API), cron-job.org (scheduler) |

---

## Quick start

**Requirements:** Node 18+, Python 3.11+, and a free [Finnhub API key](https://finnhub.io) (optional: without it the app runs on demo data).

```bash
git clone https://github.com/TECH-SUGATA/live-stock-market-dashboard.git
cd live-stock-market-dashboard
```

**Backend** (http://localhost:5000):

```bash
cd backend
python -m venv venv && source venv/bin/activate     # Windows: venv\Scripts\activate
pip install -r requirements.txt
cp ../.env.example .env                              # then edit the values
python app.py                                        # tables are created automatically
```

**Frontend** (http://localhost:5173):

```bash
cd frontend
npm install
npm run dev                                          # proxies /api to localhost:5000
```

Sign up, then press <kbd>Ctrl</kbd>/<kbd>⌘</kbd> + <kbd>K</kbd>.

---

## Configuration

Everything beyond the basics is **optional**. When a feature's settings are missing, its buttons are hidden and the rest of the app works unchanged.

### Backend (Render or `backend/.env`)

| Variable | Required | Purpose |
|---|:---:|---|
| `SECRET_KEY`, `JWT_SECRET_KEY` | ✅ | Long random strings for signing sessions. |
| `FRONTEND_URL` | ✅ | Your frontend origin, used for the CORS allowlist. |
| `FLASK_ENV` | | `production` enables secure cookies. |
| `FINNHUB_API_KEY` | | Live quotes and fundamentals. Without it, the app shows demo data. |
| `COINGECKO_API_KEY` | | Optional free Demo key for higher crypto rate limits. |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | | Hosted database. When unset, the API uses a local SQLite file (`DATABASE_URL`). |
| `FIREBASE_PROJECT_ID` | | Enables Google sign-in and password reset (server-side token verification). |
| `FIREBASE_SERVICE_ACCOUNT_JSON` | | Enables push notifications. Paste the service-account JSON on one line and treat it like a password. |
| `CRON_SECRET` | | Shared secret for `/api/alerts/check`. |
| `COOKIE_SAMESITE`, `RATELIMIT_STORAGE_URI` | | Advanced: cookie policy, and a Redis URI for rate limits across processes. |

### Frontend (Vercel or `frontend/.env.local`)

All values are **public** Firebase web-app settings from *Project settings → Your apps*.

| Variable | Purpose |
|---|---|
| `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`, `VITE_FIREBASE_MESSAGING_SENDER_ID` | Google sign-in and password reset |
| `VITE_FIREBASE_VAPID_KEY` | Web push (Cloud Messaging → Web Push certificates) |

> Vite bakes `VITE_*` values in at build time, so redeploy after changing them. Never commit `.env` files or the Firebase service-account key.

---

## Deploy

1. **Database (Turso).** Create a database, then copy its URL and an auth token. Set `TURSO_DATABASE_URL` and `TURSO_AUTH_TOKEN` on Render.
2. **API (Render).** New web service from this repo, root `backend`. Build command `pip install -r requirements.txt`, start command `gunicorn app:app`. Add the backend variables above.
3. **Frontend (Vercel).** Import the repo with root `frontend`. The included `vercel.json` rewrites `/api/*` to your Render service. Add the `VITE_FIREBASE_*` variables.
4. **Google sign-in.** In Firebase, enable the Google provider and add your Vercel domain under *Authentication → Settings → Authorised domains*. For reset links by email, also enable **Email/Password → Email link (passwordless sign-in)**. Firebase's free plan limits how many of these emails can be sent each day.
5. **Scheduled alert check.** Create a free [cron-job.org](https://cron-job.org) job, every 5 minutes: `POST https://<your-api>/api/alerts/check` with the header `X-Cron-Secret: <CRON_SECRET>`.

---

## API reference

All routes live under `/api`. Sessions use httpOnly JWT cookies. State-changing requests send the CSRF token from the `csrf_access_token` cookie in an `X-CSRF-TOKEN` header, and the bundled client does this automatically.

| Area | Method and path | Auth | Description |
|---|---|:---:|---|
| Health | `GET /health` | – | Liveness check |
| Auth | `POST /auth/register` | – | Create an account |
| | `POST /auth/login` | – | Log in with email and password |
| | `POST /auth/google` | – | Exchange a Firebase ID token for a session |
| | `POST /auth/reset-password` | – | Set a new password using a fresh, verified Firebase ID token |
| | `GET /auth/config` | – | Which optional features are enabled |
| | `GET`, `PUT /auth/me` | 🔒 | Read or update your profile |
| | `POST /auth/change-password` | 🔒 | Change your password |
| | `POST /auth/logout` | 🔒 | End the session |
| Market | `GET /stocks/quotes` | 🔒 | Batched live quotes (`?symbols=AAPL,MSFT`) |
| | `GET /stocks/fundamentals` | 🔒 | Market cap, P/E, dividend yield, beta |
| | `GET /crypto/markets` | 🔒 | Top coins with 7-day sparklines |
| Watchlist | `GET`, `POST /watchlist`, `DELETE /watchlist/:symbol` | 🔒 | Synced watchlist |
| Portfolio | `GET`, `POST /portfolio`, `PUT`, `DELETE /portfolio/:id` | 🔒 | Holdings |
| Alerts | `GET`, `POST /alerts`, `DELETE /alerts/:id` | 🔒 | Price alerts |
| | `POST /alerts/:id/trigger` | 🔒 | Mark an alert as triggered |
| | `POST /alerts/check` | 🔑 | Evaluate all alerts (cron, `X-Cron-Secret`) |
| Push | `POST`, `DELETE /push/register` | 🔒 | Register or remove a browser push token |

🔒 session cookie required · 🔑 shared-secret header

---

## Security

- **Passwords** are hashed with bcrypt. Plain text is never stored or logged.
- **Sessions** are JWTs in **httpOnly** cookies with CSRF protection (`SameSite`, plus a double-submit token). Nothing sensitive lives in `localStorage`.
- **Google sign-in** ID tokens are verified server-side for signature, audience and issuer before any session is issued. Google-only accounts get an unusable random password hash.
- **Password reset** needs a verified email and a sign-in made within the last 15 minutes, and is rate limited.
- **Rate limiting** with Flask-Limiter on authentication routes (login is limited to 5 attempts per minute, sign-up to 10 per hour).
- **CORS** is restricted to an explicit origin allowlist, with credentials.
- **Cron endpoint** uses a constant-time secret comparison and answers `404` on a wrong secret, so it doesn't advertise itself.
- **Secrets** come from environment variables only. `.env` files and the service-account key must never be committed.

StockVision is an educational project. It is **not** a brokerage or investment advisory service.

---

## Testing

```bash
cd backend
python -m unittest -v
```

The suite covers Google sign-in (token verification, account linking), password reset, long-lived sessions, crypto price fallback, alerts and push, config, a database migration, and the Turso driver. The driver tests run against an in-process fake Turso server (`backend/tests/mock_turso.py`), so no network or account is needed. To run the entire suite through that fake server:

```bash
python tests/mock_turso.py 8099 tok &
TEST_DATABASE_URL="sqlite+libsqlhttp://127.0.0.1:8099/?scheme=http&auth_token=tok" python -m unittest
```

---

## Project structure

```
.
├── backend/
│   ├── app.py              # app factory, blueprints, light auto-migration
│   ├── config.py           # env-driven config (Turso, Firebase, cookies)
│   ├── libsql_http.py      # pure-Python Turso driver + SQLAlchemy dialect
│   ├── models/             # User, Holding, WatchlistItem, Alert, Notification, PushToken
│   ├── routes/             # auth, stocks, crypto, watchlist, portfolio, alerts, push
│   ├── services/firebase.py # ID-token verification and FCM push
│   └── tests/
├── frontend/
│   ├── public/             # icons, web manifest, service worker (push + offline)
│   ├── vercel.json         # /api rewrite to Render
│   └── src/
│       ├── pages/          # Dashboard, Compare, Screener, Heatmap, Alerts, Crypto, ...
│       ├── components/     # CommandPalette, Sidebar, MobileShell, MarketTicker, InstallButton, ui
│       ├── hooks/          # useStockData (live quotes with demo fallback), useIsMobile
│       ├── pwa/            # install prompt
│       ├── context/        # AuthContext
│       └── services/       # api (axios), firebase (lazy SDK)
└── docs/screenshots/
```

---

## Roadmap

- [x] Compare, screener, heatmap and command palette
- [x] Crypto markets
- [x] Google sign-in and cross-device sync
- [x] Server-side alerts with web push
- [x] Hosted database that survives deploys
- [x] Mobile app layout and installable app
- [x] Forgot password
- [ ] Real price history (needs a paid candles provider)
- [ ] Earnings calendar
- [ ] Technical indicators (RSI, MACD, Bollinger Bands)
- [ ] Email alerts
- [ ] Light theme
- [ ] Paper-trading simulator

Ideas and pull requests are welcome. Please open an issue first for larger changes, and use [Conventional Commits](https://www.conventionalcommits.org/) (`feat:`, `fix:`, `docs:`).

---

## Author

<div align="center">

**Sugata Nayak**<br />
Full-stack developer, building data-heavy products at the intersection of finance and the web.

[![LinkedIn](https://img.shields.io/badge/LinkedIn-Sugata_Nayak-0A66C2?style=for-the-badge&logo=linkedin&logoColor=white)](https://www.linkedin.com/in/sugata-nayak-343099322)
[![Portfolio](https://img.shields.io/badge/Portfolio-tech--sugata.github.io-8B5CF6?style=for-the-badge&logo=googlechrome&logoColor=white)](https://tech-sugata.github.io/PORTFOLIO/)
[![GitHub](https://img.shields.io/badge/GitHub-TECH--SUGATA-181717?style=for-the-badge&logo=github&logoColor=white)](https://github.com/TECH-SUGATA)
[![Live app](https://img.shields.io/badge/Live-StockVision-6366F1?style=for-the-badge&logo=vercel&logoColor=white)](https://live-stock-market-dashboard-app.vercel.app/)

<br />

Released under the [MIT License](LICENSE). If StockVision helped you, a ⭐ on the repo is very welcome.

</div>
