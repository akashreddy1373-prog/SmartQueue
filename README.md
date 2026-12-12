SmartQueue Frontend
Responsive HTML/CSS/vanilla-JavaScript frontend for SmartQueue. It contains customer registration and token tracking, staff queue controls, an administrator overview, and a team login page.
Structure
```text
frontend/
├── index.html
├── track.html
├── staff.html
├── admin.html
├── login.html
├── css/
│   └── style.css
└── js/
    ├── api.js
    ├── register.js
    ├── track.js
    ├── staff.js
    ├── admin.js
    └── auth.js
```
Run locally
In a VS Code PowerShell terminal, start the frontend server from the `frontend` folder and bind it to the IPv4 loopback address:
```powershell
Set-Location C:\SmartQueue\frontend
python -m http.server 5500 --bind 127.0.0.1
```
Then open `http://127.0.0.1:5500/index.html` in your browser. Do not browse to `http://[::]:5500/`: `[::]` is the server's unspecified IPv6 listen address, not a browser destination. If port 5500 is already in use, stop the existing server in its terminal with `Ctrl+C` before starting this one.

Start the FastAPI backend separately on `http://127.0.0.1:8000`. The backend source is not included in this project folder, so use the startup command and app module name for your backend project.
If your backend uses another host or port, update `window.SMARTQUEUE_API_BASE` in each HTML page.
Do not open pages directly using `file://`; use a local HTTP server.
API contract expected by this frontend
Base URL: `http://127.0.0.1:8000/api`
Method	Path	Used by
POST	`/register`	Customer registration
GET	`/track/{token}`	Customer tracking
GET	`/queue`	Staff and admin dashboards
POST	`/call-next`	Staff calls next visitor
PATCH	`/status/{token}`	Staff updates status
POST	`/auth/login`	Staff/admin login
GET	`/auth/me`	Optional session validation
POST	`/admin/reset`	Admin demo reset
Expected request examples
`POST /register`
```json
{"name":"Alex Morgan","phone":"9876543210","service":"General","priority":"regular"}
```
`POST /call-next`
```json
{"service":"General"}
```
`PATCH /status/Q-101`
```json
{"status":"Completed"}
```
`POST /auth/login`
```json
{"email":"staff@example.com","password":"your-password"}
```
Expected response fields
Registration: `token`, `position`, `estimated_wait`
Tracking: `token`, `status`, `position`, `people_ahead`, `estimated_wait`, `current_serving`
Queue: `queue` (array), `total_count`, `waiting_count`, `completed_count`, `no_show_count`, `current_serving`
Login: `access_token` (or `token`), `role` (`staff` or `admin`); optionally `user: {name, role}`
Queue entries should include `token`, `name`, `service`, `priority`, and `status`.
Important backend integration notes
The frontend expects JSON responses and sends `Content-Type: application/json`.
Enable CORS in FastAPI for the frontend origin, `http://127.0.0.1:5500` (and `http://localhost:5500` if you also use that address).
Authentication uses a bearer token stored in `localStorage`. The login endpoint should return a JWT or another bearer token accepted by the backend.
The login endpoint should return a role of `staff` or `admin`. Admin page access is restricted in the frontend; enforce authorization again on the backend.
`POST /admin/reset` is a suggested path. If your backend uses another path, update only the `reset()` method in `js/api.js`.
The UI polls queue data every 10–15 seconds. This is polling, not WebSocket-based real-time delivery.
The frontend does not implement secure authentication by itself. Password verification, token creation, role checks, and permissions must be implemented by the backend.
Data and security
Never commit real credentials, `.env` files, database files, access tokens, or customer personal data. The backend owns the database and secrets. The frontend must not contain secret keys.