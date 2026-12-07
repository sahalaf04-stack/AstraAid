# E-Rescue: Smart Emergency Response & Help Platform

A full-stack college mini-project. Registered users raise one of four emergency alerts (Medical, Fire, Accident, Police) with their profile photo and GPS location. Administrators monitor every alert on a live dashboard and manage its status.

> **Academic prototype.** An SOS only creates a record in this platform's database. It does **not** contact police, hospitals, fire departments or ambulances. In a real emergency call **112** (India).

## Features
- Registration with validation, profile photo upload (JPG/JPEG/PNG/WEBP, content-checked, 2 MB limit) and live preview
- Separate user and admin login, JWT sessions, Argon2 password hashing, role-based route protection
- Four separate SOS buttons, each with its own colour, icon, description and confirmation popup
- Browser GPS capture (alert can still be sent if permission is denied; no fake coordinates are ever created)
- Admin alert panel: every new SOS appears within ~3 seconds in a prominent panel (category title, photo, phone, GPS, address, time, Pending/Responded/Resolved) with an emergency siren sound, flashing tab title, unread indicators and optional desktop notifications
- **Ping Me / Call** on every alert: *Call* opens the phone's own dialler (tel: link); *Ping Me* sends a notification to the user's dashboard. Both record the response in MongoDB
- Admin and user can be logged in at the same time (two tabs) without logging each other out
- Admin dashboard: registered photo, contact details, category and status filters, Leaflet/OpenStreetMap map, status updates with history, statistics, user list, automatic refresh every 4 seconds with new-alert notifications
- Nearby emergency services: hospitals, police stations, fire stations, ambulance services and emergency medical centres around the user's current GPS position (OpenStreetMap / Overpass API), sorted by distance, with full address, clickable phone number (or "Phone number unavailable"), Google Maps directions and map markers
- Offline use: the app opens without a network (service worker), SOS alerts are saved on the device and sent automatically when the connection returns (no duplicates), last profile / history / nearby services stay visible, emergency numbers and SMS-to-contact fallback work without internet
- User pages: dashboard, emergency history with live status, profile editing

## Tech stack
React 18 + Vite, React Router, Lucide icons, Leaflet / OpenStreetMap | Python FastAPI, PyMongo, PyJWT, Argon2 | MongoDB Atlas

## Folder structure
```text
E-Rescue/
├── backend/            FastAPI app (main.py, routers/, models/, services/, utils/, uploads/)
├── frontend/           React + Vite app (src/components, pages, layouts, services, hooks, context, styles)
└── README.md
```

## 1. Prerequisites (Windows)
- Python 3.10 or newer: https://www.python.org/downloads/ (tick "Add Python to PATH")
- Node.js 18 or newer: https://nodejs.org
- VS Code and a free MongoDB Atlas account

## 2. MongoDB Atlas setup
1. Create a free **M0 cluster** at https://www.mongodb.com/atlas.
2. **Database Access**: add a database user (letters and numbers in the password avoid URL-encoding problems).
3. **Network Access**: add your IP address (or "Allow access from anywhere" for development).
4. **Connect > Drivers**: copy the connection string, e.g. `mongodb+srv://USER:PASSWORD@cluster0.xxxxx.mongodb.net/`.

## 3. Backend setup
Open a PowerShell terminal in VS Code:
```powershell
cd E-Rescue\backend
python -m venv venv
.\venv\Scripts\Activate.ps1
pip install -r requirements.txt
Copy-Item .env.example .env
notepad .env
```
(If activation is blocked: `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, then activate again.)

Edit `.env`:
| Variable | Meaning |
|---|---|
| `MONGODB_URI` | your Atlas connection string |
| `JWT_SECRET` | generate: `python -c "import secrets; print(secrets.token_urlsafe(48))"` |
| `CORS_ORIGINS` | frontend URL(s), default `http://localhost:5173` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | the first admin account, created automatically at startup |
| `NOMINATIM_USER_AGENT` (optional) | identifies your project to OpenStreetMap's address lookup, e.g. `E-Rescue/1.0 (you@example.com)` |
| `REVERSE_GEOCODING` (optional) | `true` (default) turns SOS GPS coordinates into a street address; `false` disables it |

Run:
```powershell
uvicorn main:app --reload --port 8000
```
Expected: `Admin account created for ...` and `MongoDB connected, indexes ready.` API docs: http://localhost:8000/docs

## 4. Frontend setup
Open a **second** terminal:
```powershell
cd E-Rescue\frontend
npm install
Copy-Item .env.example .env
npm run dev
```
Open http://localhost:5173. `VITE_API_URL` in `frontend/.env` must point to the backend (default `http://localhost:8000`).

## 5. Using the app
1. **Register** at `/register` with a photo, then log in at `/login`.
2. On the dashboard press one of the four SOS buttons, allow location, confirm.
3. Open `/admin/login` in a second tab (or another browser) and sign in with `ADMIN_EMAIL` / `ADMIN_PASSWORD`. Both sessions can stay logged in at the same time.
4. The alert appears within about 4 seconds with a notification. Click it to see the photo, details, map and to change its status.
5. Back in the user window, open **Emergency history**: the new status appears automatically.

GPS works on `http://localhost`. On a phone or another PC it needs HTTPS.

**Nearby services:** on the user dashboard press *Find services near me* and allow location. Data comes live from the public Overpass API, so it needs an internet connection; coverage depends on what OpenStreetMap contributors have mapped, and phone numbers appear only when listed.

## 5b. Offline use (what works and what cannot)
**What works without internet**
- The app opens (after it has been opened once online) and shows your last saved profile, emergency history and nearby-services list. Map tiles you viewed before are cached.
- You can press an SOS. The alert, description and GPS position are **saved on the device** and shown under *Waiting to send*. They are sent automatically when the connection returns (checked when the app opens, when the browser comes back online, and every 15 seconds). A retry never creates a duplicate alert.
- The *Emergency numbers* card (112, 100, 101, 102, 108, 1091) and the **Call 112** and **SMS my emergency contact** buttons. Calls and SMS use the mobile network, not the internet. The SMS contains the category and an OpenStreetMap link to the saved location.
- Administrators see when an alert was pressed offline ("Sent late") together with when it reached the server.

**What cannot work without internet**
- Administrators cannot see an alert until it is actually sent. While it is queued, nobody has been alerted, and the app says so clearly. For real emergencies call 112.
- GPS needs a device with a GPS chip (phones). Many laptops cannot get a position offline, so the alert is saved without coordinates.
- Logging in, registering, status updates and loading fresh nearby services need the internet.

**How to test offline**
1. Log in as a user while online, and open the dashboard once.
2. In Chrome press F12 > **Network** tab > set throttling to **Offline** (or turn on airplane mode on a phone).
3. Refresh the page: it should still load. Press an SOS: you see "Saved on this device. Not sent yet.", and the alert appears under *Waiting to send*.
4. Set throttling back to **No throttling**: within about 15 seconds the banner says the alert was sent, and it appears in the admin dashboard.

For the best result test the production build: `npm run build` then `npm run preview`. In development (`npm run dev`) the service worker also works but you must load the page online once first. To reset it: F12 > Application > Service Workers > Unregister, and Storage > Clear site data.

Installing: in Chrome/Edge use the install icon in the address bar (or "Add to Home screen" on a phone) to open E-Rescue like an app.

> Privacy note: your last profile, history and pending alerts are kept in the browser's local storage on the device so the app works offline. They are removed (except unsent alerts) when you log out.

## 5c. Admin alerts, sound and Ping Me / Call
- **New SOS panel.** A red panel at the top of the admin dashboard (visible in both the *Emergencies* and *Registered users* sections) lists every unread alert with a clear title: MEDICAL EMERGENCY, FIRE EMERGENCY, ROAD ACCIDENT or POLICE ASSISTANCE NEEDED, the user's photo, name, phone, GPS latitude/longitude, street address (looked up from the GPS position by OpenStreetMap Nominatim, when available), time, and the status as **Pending / Responded / Resolved**.
- **Sound.** A siren plays once for each alert that arrives while the dashboard is open (never for alerts that already existed when you opened it). Browsers block sound until you click once on the page: if you see the amber **Enable alert sound** button, click it. **Test sound** plays a short sample, and **Sound on/off** mutes it. The tab title flashes `(n) NEW SOS ALERT`, and **Desktop alerts** adds a system notification when the tab is in the background.
- **Unread indicator.** New alerts have a red dot and a count badge on the *Emergencies* tab. Opening an alert, responding to it or pressing *Mark read* clears it (saved in MongoDB, so it is the same for every admin session).
- **Call.** Opens your phone's calling app with the user's number (`tel:`). On a computer it opens whatever app handles phone links (for example Phone Link or Skype). The click is recorded as a response.
- **Ping Me.** Sends a notification to the user's dashboard ("An administrator wants to contact you...") with a beep. The alert moves from *Pending* to *Responded* (status ACKNOWLEDGED) and the contact log shows who pinged and when.
- **Real time.** The dashboard asks the server every 3 seconds, also while the browser tab is in the background, so alerts arrive within about 3 seconds. WebSockets would make this instant (see Future improvements).

## 6. Testing checklist (Swagger at /docs)
| # | Test | How |
|---|---|---|
| 1 | Registration + photo | `POST /api/auth/register` (multipart) or the web form |
| 2 | Duplicate email rejected | register the same email again: 409 |
| 3 | Invalid login rejected | wrong password: 401 |
| 4 | Authorize | log in, click **Authorize** in Swagger, paste the `access_token` |
| 5 | Four SOS categories | `POST /api/emergencies/sos/{category}` with `medical`, `fire`, `accident`, `police` |
| 6 | Photo on admin side | `GET /api/admin/emergencies` (admin token): `profile_photo` is the registered photo |
| 7 | Category/status filters | `?category=FIRE`, `?status=NEW` |
| 8 | Status update + history | `PATCH /api/admin/emergencies/{id}/status` |
| 9 | Protection | user token on `/api/admin/*`: 403; no token: 401; bad id: 400 |
| 10 | Auto refresh | keep admin dashboard open, raise an SOS as a user |
| 12 | Offline SOS queue | follow section 5b |
| 13 | SOS types reach admin | as a user press Medical, Fire, Accident, Police one by one: each appears in the admin panel with its own title and colour, and the siren plays |
| 14 | Ping Me / Call | admin presses *Ping Me*: the user's dashboard shows a notice within ~5 s; *Call* opens the dialler; the alert becomes Responded |
| 15 | Nearby services | user dashboard > Search Nearby Emergency Locations: results with address, phone (or "Phone number unavailable") and Google Maps directions |
| 16 | Unread/duplicates | reload the admin page: old alerts do not play the sound again; double-clicking an SOS creates one alert |
| 17 | Notification privacy | log in as a second user: they never see the first user's pings (`GET /api/notifications/my`) |
| 11 | Nearby services | user dashboard > Find services near me; change radius and filters |

## 7. API summary
| Method | Path | Access |
|---|---|---|
| POST | `/api/auth/register`, `/api/auth/login`, `/api/admin/login` | public |
| GET | `/api/auth/me`, `/api/user/profile`, `/api/emergencies/my` | user |
| PUT | `/api/user/profile` | user |
| POST | `/api/emergencies/sos/{medical\|fire\|accident\|police}` | user |
| GET | `/api/admin/emergencies`, `/api/admin/emergencies/{id}`, `/api/admin/emergency-statistics`, `/api/admin/users`, `/api/admin/users/{id}` | admin |
| PATCH | `/api/admin/emergencies/{id}/status` | admin |
| POST | `/api/admin/emergencies/{id}/respond` body `{"action": "PING" or "CALL"}` | admin |
| POST | `/api/admin/emergencies/{id}/seen` | admin |
| POST | `/api/admin/emergencies/seen-all` | admin |
| GET | `/api/notifications/my` | user |
| POST | `/api/notifications/{id}/read`, `/api/notifications/read-all` | user |

## 8. Database design
- `users`: full_name, email (unique), phone, hashed_password, profile_photo, address, emergency_contact, blood_group, created_at
- `notifications`: user_id, emergency_id, category, type, message, read, created_at
- `admins`: email (unique), hashed_password, created_at
- `emergency_alerts`: user_id, client_id, client_time (offline alerts), full_name, email, phone, profile_photo, emergency_contact, blood_group, address, category, description, latitude, longitude, status, created_at, updated_at, status_history[]
- New alert fields: admin_seen, location_address, responded_at, responded_by, last_contact_action, last_contact_at, contact_log[]
- Indexes: users.email, admins.email, alerts.category, status, user_id, created_at

## 9. Deployment
**MongoDB Atlas**: already cloud-hosted. For Render, add `0.0.0.0/0` in Network Access (Render IPs change) and use a strong database password.

**Backend on Render**
1. Push the project to GitHub (`.env` is git-ignored).
2. Render > New > Web Service > select the repo, **Root Directory** `backend`.
3. Build command: `pip install -r requirements.txt` | Start command: `uvicorn main:app --host 0.0.0.0 --port $PORT`
4. Environment variables: `MONGODB_URI`, `MONGODB_DB_NAME`, `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, and `CORS_ORIGINS=https://your-app.vercel.app`.

**Frontend on Vercel**
1. Vercel > New Project > select the repo, **Root Directory** `frontend` (Vite is auto-detected).
2. Environment variable `VITE_API_URL=https://your-backend.onrender.com`.
3. Add `frontend/vercel.json` (included) so page refreshes on routes like `/admin` work.
4. After deploying, put the Vercel URL into the backend's `CORS_ORIGINS`.

**Profile photo storage in production.** Render's free web services have an ephemeral disk: files in `backend/uploads/` disappear on every redeploy or restart, which would break every registered photo. Use one of:
- a Render **Persistent Disk** mounted at `backend/uploads` (paid), or
- **cloud storage** (recommended): Cloudinary, AWS S3 or Supabase Storage. Replace the body of `save_profile_photo()` in `backend/services/photo_service.py` with an upload to the provider and store the returned HTTPS URL in `profile_photo`. The frontend already accepts full `https://` URLs.

## 10. Troubleshooting
| Problem | Fix |
|---|---|
| `Missing environment variable` | `.env` is missing or not inside `backend/`. Run uvicorn from `backend`. |
| `MongoDB connection FAILED` | IP not allowed in Atlas Network Access, wrong password (URL-encode `@ : /`), or a blocked network (try a hotspot). |
| `JWT_SECRET is still the placeholder` | Generate a real secret. |
| "Cannot reach the server" in the browser | Backend not running, or `VITE_API_URL` is wrong. Restart `npm run dev` after editing `.env`. |
| CORS error in the console | Add the exact frontend origin to `CORS_ORIGINS` and restart the backend. |
| Admin cannot log in | Check `ADMIN_EMAIL`/`ADMIN_PASSWORD` in `.env`. The admin is created only if that email does not exist yet. |
| Photo not showing | Backend must be running; photos are served from `/uploads/`. |
| Location never captured | Allow location in the browser address bar. GPS needs `localhost` or HTTPS. |
| `pip` or `uvicorn` not recognised | Activate the venv: `.\venv\Scripts\Activate.ps1`. |

## 11. Future improvements
- WebSockets (FastAPI `WebSocket` + broadcast on new alert) to replace 3-second polling: the dashboard would receive new alerts instantly instead of asking for them
- Cache nearby-service results on the backend, and show them to the user right after an SOS
- Cloud image storage, rate limiting on SOS, optional AI-based priority detection from the description
