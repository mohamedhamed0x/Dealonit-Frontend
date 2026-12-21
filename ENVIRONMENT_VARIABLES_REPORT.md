# DealOnIt Frontend — Environment Variables & Vercel Deployment Report

Date: 2026-12-21  
Scope: `dealOnItFront-main/` (React 19 + Vite 8 frontend only)  
Production backend: `https://api.dealonit.com`  
Production frontend domains: `https://dealonit.com`, `https://www.dealonit.com`

## Audit method

Audited all active frontend code and build/deployment configuration:

- `src/**/*.js`, `src/**/*.jsx`, `src/**/*.css` (including services, contexts, pages, components, utilities and tests)
- `vite.config.js`, `vercel.json`, `index.html`, `package.json`, `.env.example`, `README.md`, `.gitignore`, `public/`
- Searched for `import.meta.env`, `process.env`, `VITE_`, `loadEnv`, hardcoded `http(s)://`/`ws(s)://` URLs, `axios.create`, `baseURL`, `fetch`, `WebSocket`, Socket.IO initialization, `window.location`, and external provider references
- Cross-checked backend configuration only to classify which variables must remain backend-only on Dokploy; no backend or frontend application code was changed

## 1. Findings summary

The frontend supports **exactly one environment variable**:

**`VITE_API_BASE_URL`**

Evidence and behavior:

- Read at `src/utils/apiConfig.js:28` via `import.meta.env?.VITE_API_BASE_URL`.
- Normalized by `normalizeApiBaseUrl()` (`src/utils/apiConfig.js:11-25`): trailing slashes are removed and the `/api` mount is guaranteed exactly once, so both `https://api.dealonit.com` and `https://api.dealonit.com/api` resolve to `https://api.dealonit.com/api`.
- Used as `baseURL` by the shared Axios client (`src/services/axios.js:4-6`); all API calls use paths without `/api`.
- Backend origin is derived from it (`getBackendOrigin()`):
  - Listing image URLs resolve `/uploads/...` against `https://api.dealonit.com` (`src/utils/imageUrl.js`).
  - Socket.IO in `src/pages/Chat.jsx:285` uses `getSocketBaseUrl()`, yielding `https://api.dealonit.com`, or the browser origin if a same-origin relative API base is configured.
- No `process.env` references exist in frontend source.
- No other `import.meta.env.*` variables exist in source or Vite config.
- No frontend environment variables are used for MyFatoorah, Cloudinary, Zoho Mail/SMTP, OTP, JWT, MongoDB, payment callbacks, or third-party APIs. Those integrations are server-side through the backend API only.
- No sensitive credential is currently referenced by frontend code. There is no existing secret-exposure issue in the frontend environment configuration.

## 2. Required frontend / Vercel environment variables

| Variable | Required? | Format | Production value | Local development value |
| --- | --- | --- | --- | --- |
| `VITE_API_BASE_URL` | **Required in Production** (code has a localhost fallback, which is not usable in production) | Absolute `http(s)://` URL; include `/api` or the code appends it | `https://api.dealonit.com/api` | `http://localhost:5000/api` |

- **Exact name:** `VITE_API_BASE_URL`
- **Exposure:** Public browser configuration (Vite embeds it in the built JavaScript).
- **Purpose:** Backend API base URL for Axios, backend origin for uploaded images (`/uploads/...`), and Socket.IO base URL.
- **Build behavior:** Vite replaces `import.meta.env.VITE_API_BASE_URL` at **build time**. After changing it in Vercel, a new deployment/build is required; changing it does not affect an already-built deployment.
- **Failure behavior if omitted:** In production builds (`import.meta.env.PROD === true`), a missing or blank variable throws a clear descriptive error from `getApiBaseUrl()` instead of falling back; the production app must provide `VITE_API_BASE_URL`. In development, the app keeps the `http://localhost:5000/api` fallback (`DEFAULT_API_BASE_URL` in `src/utils/apiConfig.js:1`).

## 3. Optional frontend environment variables

**None.** No other frontend environment variable is referenced or supported by the code.

In particular, do **not** invent or add:

- `VITE_SOCKET_URL` — Socket.IO origin is derived automatically from `VITE_API_BASE_URL`.
- `VITE_UPLOADS_URL` / `VITE_IMAGE_BASE_URL` — image URLs are derived automatically from `VITE_API_BASE_URL`.
- `VITE_FRONTEND_URL` — frontend navigation is path-relative; MyFatoorah return URLs are backend configuration.
- `VITE_MYFATOORAH_*`, `VITE_CLOUDINARY_*`, `VITE_ZOHO_*`, `VITE_API_KEY`, `VITE_MONGO_URI`, `VITE_JWT_SECRET` — unsupported and would expose private credentials in the browser bundle.

There are also no Vite `define` entries or custom environment prefixes in `vite.config.js`.

## 4. Vercel configuration

Configure this in the Vercel project for `dealOnItFront-main`:

| Setting | Value |
| --- | --- |
| Environment variable | `VITE_API_BASE_URL` |
| Production value | `https://api.dealonit.com/api` |
| Preview value | Use `https://api.dealonit.com/api` if previews should test the production backend, or a separate HTTPS staging backend URL ending in `/api` |
| Development value | `http://localhost:5000/api` (optional local `.env.local`) |
| Framework preset | Vite |
| Build command | `npm run build` |
| Output directory | `dist` |
| SPA routing | Existing `vercel.json` rewrites all paths to `/index.html`; routes such as `/payment/return`, `/payment/:listingId`, `/admin`, `/profile` require this rewrite |

- Configure `VITE_API_BASE_URL` in **Vercel Project Settings → Environment Variables** for the Production environment (and Preview if needed), then trigger a new deployment.
- It is a public value; it contains no secret.
- Do not commit a real `.env` file. Use Vercel environment variables for deployed builds.
- Current Vercel configuration has no custom redirect between `www.dealonit.com` and `dealonit.com`; see section 8.

## 5. Backend / Dokploy variables (must remain exclusively in the backend)

These are **not** frontend variables and must never be prefixed with `VITE_` or configured in Vercel. They belong only in the backend service environment on Dokploy (source: backend `.env.example`, `config/myfatoorah.js`, `services/emailService.js`, `server.js`, `services/otpService.js`, `controllers/authController.js`).

### Core backend (private / server-only)

| Variable | Required? | Classification | Recommended production value / note |
| --- | --- | --- | --- |
| `PORT` | Optional | Backend config | `5000` (or Dokploy internal port); default `5000` |
| `MONGO_URI` | **Required** | **Private secret** | `<your MongoDB production connection string>`; backend refuses to start without it |
| `JWT_SECRET` | **Required** | **Private secret** | `<long random high-entropy production secret>`; backend signs/verifies JWTs; never expose to frontend |
| `JWT_EXPIRES_IN` | Optional | Backend config | `7d` |
| `OTP_HASH_SECRET` | Recommended | **Private secret** | `<separate long random secret>`; falls back to `JWT_SECRET` if omitted, but a separate secret is recommended |
| `IDENTITY_PRIVATE_DIR` | Optional | Backend path | Private identity-document storage path outside public `uploads/`; defaults to backend private storage path |
| `RATE_LIMIT_WINDOW_MS` | Optional | Backend config | `900000` (numeric milliseconds; code default is 15 minutes) |
| `RATE_LIMIT_MAX` | Optional | Backend config | `100` |

### Zoho Mail SMTP (backend only; required for registration/OTP email delivery)

| Variable | Required? | Classification | Recommended production value / note |
| --- | --- | --- | --- |
| `ZOHO_SMTP_HOST` | **Required** | Backend config | `smtp.zoho.com` (or the host for your Zoho account's datacenter) |
| `ZOHO_SMTP_PORT` | Optional (default `465`) | Backend config | `465` |
| `ZOHO_SMTP_SECURE` | Optional (default based on port) | Backend config | `true` for port 465 |
| `ZOHO_SMTP_USER` | **Required** | Backend account | `<your Zoho mailbox address>` |
| `ZOHO_SMTP_PASSWORD` | **Required** | **Private secret** | `<Zoho app-specific password>`; never expose to frontend |
| `ZOHO_FROM_EMAIL` | Recommended (defaults to user) | Backend config | `<your Zoho sender address>` |
| `ZOHO_FROM_NAME` | Optional (default `Deal On It`) | Backend config | `Deal On It` |

### MyFatoorah Saudi Arabia (backend only)

| Variable | Required? | Classification | Recommended production value / note |
| --- | --- | --- | --- |
| `MYFATOORAH_ENVIRONMENT` | **Required** | Backend config | `production` |
| `MYFATOORAH_API_URL` | **Required** | Backend config | `https://api-sa.myfatoorah.com` (must match `production`; sandbox uses `https://apitest.myfatoorah.com`) |
| `MYFATOORAH_API_KEY` | **Required** | **Private secret** | `<MyFatoorah production API key>`; server-side only |
| `MYFATOORAH_WEBHOOK_SECRET` | **Required for webhook v2** | **Private secret** | `<MyFatoorah portal Webhook v2 secret>`; no fallback |
| `MYFATOORAH_CALLBACK_URL` | **Required for payments** | Backend config (public URL) | `https://dealonit.com/payment/return` (must be public HTTPS; no localhost) |
| `MYFATOORAH_ERROR_URL` | **Required for payments** | Backend config (public URL) | `https://dealonit.com/payment/return` (must be public HTTPS; no localhost) |
| `MYFATOORAH_TIMEOUT_MS` | Optional | Backend config | `20000` (clamped/validated between 1000 and 120000 ms) |

Also configure the following in the MyFatoorah merchant portal (not an environment variable in this app):

- Webhook v2 URL: `https://api.dealonit.com/api/payments/myfatoorah/webhook` (HTTPS with valid certificate)
- Callback/error URLs: point to the production frontend route `https://dealonit.com/payment/return` (or match the configured backend env values)

### Legacy Cloudinary variables in backend `.env.example`

`CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` remain listed in the backend template, but the active backend code uses Multer/local upload storage and does not reference them. They are legacy/optional and must remain **backend-only** if ever used; never put them in Vercel or a `VITE_` variable.

## 6. Public vs private classification

| Category | Variables | Where configured |
| --- | --- | --- |
| Public frontend configuration | `VITE_API_BASE_URL` | **Vercel** (embedded in browser bundle) |
| Public backend URLs/config | `MYFATOORAH_CALLBACK_URL`, `MYFATOORAH_ERROR_URL`, `MYFATOORAH_API_URL`, `MYFATOORAH_ENVIRONMENT`, Zoho host/port/from values, `PORT`, `RATE_LIMIT_*` | **Backend / Dokploy only** (not browser env) |
| Private backend secrets | `MONGO_URI`, `JWT_SECRET`, `OTP_HASH_SECRET`, `ZOHO_SMTP_PASSWORD`, `MYFATOORAH_API_KEY`, `MYFATOORAH_WEBHOOK_SECRET`, and `CLOUDINARY_API_SECRET` if legacy ever used | **Backend / Dokploy secrets only** |
| Backend account/config values | `ZOHO_SMTP_USER`, `ZOHO_FROM_EMAIL`, `ZOHO_SMTP_HOST`, `IDENTITY_PRIVATE_DIR` | **Backend / Dokploy only** |

**Security warning:** Every `VITE_*` variable is bundled into client-side JavaScript and visible to anyone. Never move any backend secret or API key into a Vercel frontend variable.

## 7. Hardcoded URLs and configuration constants found

| Location | URL / value | Assessment |
| --- | --- | --- |
| `src/utils/apiConfig.js:1` | `http://localhost:5000/api` | Default fallback only; production must override via `VITE_API_BASE_URL` |
| `src/components/ListingComponents/ListingCard.jsx:128`, `src/pages/AdminPage.jsx:1111` | `https://wa.me/${number}` | Intentional WhatsApp contact deep link; not a configurable service endpoint |
| `src/components/Profile/ListingCard.jsx:95` | `https://placehold.co/600x400?text=No+Image` | External placeholder image fallback; not required for core functionality and not currently env-configurable |
| `index.html`, `Layout.jsx`, `Login.jsx`, `Register.jsx`, etc. | `/logo.png`, `/placeholder-image.png` | Local `public/` assets; not env-dependent |
| `src/pages/Chat.jsx:15`, `src/pages/ListingDetails.jsx:27` | Commented-out `http://localhost:5000` URLs | Inactive legacy comments; not used |
| `src/pages/PaymentResult.jsx:670` | `href={payment.invoiceUrl}` | Hosted payment URL supplied by backend after server-side creation; not hardcoded in frontend |
| `src/utils/imageUrl.test.js`, `src/utils/apiConfig.test.js` | `https://api.dealonit.com/api` test fixtures | Tests only; not runtime configuration |

No active production backend URL is hardcoded in the frontend; the only hardcoded backend URL is the localhost fallback.

## 8. Missing configuration / potential production deployment issues

1. **Production env var must be set in Vercel.** If `VITE_API_BASE_URL` is missing or blank during a production build, `getApiBaseUrl()` throws a clear error at app startup instead of silently using localhost. Set it to `https://api.dealonit.com/api` and redeploy.
2. **Build-time inlining.** Changing `VITE_API_BASE_URL` in Vercel only takes effect after a new build/redeployment. Verify the Production environment scope before deploying.
3. **Canonical domain and `www` redirect.** The app stores the JWT in `localStorage` under the current origin, and the MyFatoorah return URL is configured backend-side (recommended `https://dealonit.com/payment/return`). If users begin checkout on `https://www.dealonit.com` but are returned to `https://dealonit.com`, `localStorage` from `www` is not available on the apex domain, so the protected `/payment/return` route may show the auth-required modal until the user logs in again. Configure a permanent redirect between `www.dealonit.com` and `dealonit.com` in Vercel/DNS and use the same canonical origin for `MYFATOORAH_CALLBACK_URL` / `MYFATOORAH_ERROR_URL`. Current `vercel.json` only contains the SPA rewrite, not a domain redirect.
4. **Backend CORS / Socket.IO origin.** The current backend uses permissive `cors()`/`origin: "*"` configuration, so the production frontend domains can call it, but it is broader than necessary. Restricting backend CORS/Socket.IO allowed origins to `https://dealonit.com` (and `www` if retained) is recommended as backend hardening (outside this frontend-only task).
5. **MyFatoorah production config must match.** Backend `MYFATOORAH_ENVIRONMENT=production` requires `MYFATOORAH_API_URL=https://api-sa.myfatoorah.com`; a sandbox URL with production environment fails closed. Callback/error URLs must be public HTTPS, not localhost. These are backend/Dokploy settings and must not be duplicated in Vercel.
6. **SPA rewrite already present.** `vercel.json` rewrites all paths to `/index.html`, which is required so `/payment/return`, `/payment/:listingId`, `/profile`, `/admin`, etc. work on direct navigation/refresh. Keep this file in the deployed project root; no frontend env variable is needed for routing.
7. **No frontend integration secrets are missing.** MyFatoorah, Cloudinary, Zoho SMTP and OTP are backend-side only; the frontend obtains hosted invoice URLs and API results from the backend. Do not add provider secrets to Vercel to "fix" a frontend integration.
8. **`.env.example` tracking note.** The frontend `.gitignore` contains `.env.*`, so `.env.example` can be ignored in a fresh nested frontend git clone unless explicitly tracked/forced or given a negation rule. No real `.env` should ever be committed. No commit was made for this audit.

## 9. Copy-paste Vercel configuration

```dotenv
# Vercel → Project Settings → Environment Variables → Production
VITE_API_BASE_URL=https://api.dealonit.com/api
```

That is the complete list of frontend/Vercel environment variables required by the current code.
