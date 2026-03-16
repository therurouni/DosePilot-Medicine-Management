# DosePilot: Medicine Adherence and Prescription Management Platform

DosePilot is a full-stack healthcare application for managing prescriptions, daily medicine schedules, adherence tracking, and reminder automation. The codebase is structured as a React single-page app backed by an Express and MongoDB API, with OCR support for prescription text extraction and background jobs for notification handling.

## Project Description

This project is best understood as an MVP for medicine management with three main personas:

- Patients can sign up, manage their profile, view today's medicine schedule, mark doses as taken or not taken, review prescription history, and export adherence reports as PDF.
- Healthcare organisations can search patients, create prescriptions with multiple medicines, look up medicines from a seeded catalog, and use OCR-assisted text extraction while entering prescriptions.
- A lightweight admin flow can list users and change account roles so a user can act as an organisation.

The product already includes several practical features:

- JWT-based sign up and sign in
- Role-aware UI for patients and organisations
- Daily medicine checklist with per-slot take and untake actions
- Prescription history for both patients and organisations
- Searchable medicine database with seeded sample medicines
- OCR proxy endpoint for prescription image text extraction
- Scheduled reminder, missed-dose, expiry, and new-medicine notifications
- Background SMS sending through Fast2SMS
- Multilingual UI support with static translations and external translation fallback
- Adherence dashboards with charting and PDF export

## High-Level Architecture

```mermaid
flowchart LR
  A["React SPA\nclient/"] -->|JWT + REST| B["Express API\nserver/"]
  B --> C[("MongoDB")]
  B --> D["OCR.space API"]
  E["Cron service\nnode-cron"] --> C
  F["Notification worker"] --> C
  F --> G["Fast2SMS"]
  A --> H["Dynamic translation utility"]
  H --> I["MyMemory / LibreTranslate"]
```

## Architecture Summary

- The frontend in `client/` is a Vite-powered React app with route-based screens for auth, medicines, prescriptions, reports, profile management, and admin tasks.
- The backend in `server/` is a single Express process that exposes REST APIs and also starts cron jobs plus the notification worker after MongoDB connects.
- MongoDB stores the main domain records: users, prescriptions, medicine schedule entries, notifications, and the medicine reference catalog.
- Prescription creation is the main write-heavy workflow. It creates one prescription record, one or more medicine records, and immediate "new medicine added" notifications.
- Daily adherence is modeled with six meal-time boolean slots on each medicine record. Those per-day `taken` flags are reset at midnight, while total `takenCount` and `missedCount` accumulate over time.
- OCR and dynamic translation rely on external services, so those features are integration points rather than locally self-contained modules.

## Main Modules

### Frontend

- `client/src/App.jsx` wires the main routes.
- `client/src/components/Home.jsx` is the patient landing view and embeds the daily checklist.
- `client/src/components/DailyMedicineChecklist.jsx` fetches today's schedule and lets the patient mark doses taken or not taken.
- `client/src/components/Prescriptions.jsx` handles both patient prescription history and organisation-side prescription creation.
- `client/src/components/Reports.jsx` renders adherence charts and exports PDF summaries.
- `client/src/components/MedDatabase.jsx` lists and filters the medicine catalog.
- `client/src/components/Profile.jsx` manages patient profile data, emergency contacts, and family members.
- `client/src/components/SuperAdminDashboard.jsx` provides a lightweight user-role management screen.

### Backend

- `server/server.js` boots Express, connects MongoDB, mounts routes, starts cron jobs, and starts the notification worker.
- `server/routes/auth.js` handles signup and signin.
- `server/routes/prescription.js` handles patient search, prescription creation, and prescription history queries.
- `server/routes/medicine.js` handles daily schedule retrieval, medicine stats, take and untake actions, and debug trigger endpoints for reminder flows.
- `server/routes/notification.js` exposes notification listing and read-state APIs.
- `server/routes/profile.js` handles patient profile CRUD.
- `server/routes/medDatabase.js` serves the medicine reference catalog.
- `server/routes/ocr.js` proxies OCR image extraction requests to OCR.space.
- `server/routes/admin.js` lists users and updates `userType`.

### Background Processing

- `server/services/cronService.js` schedules time-based reminders, missed-dose checks, expiry checks, and midnight resets.
- `server/services/notificationWorker.js` polls unsent notifications and dispatches SMS messages if Fast2SMS is configured.
- `server/utils/sms.js` normalizes Indian mobile numbers and sends SMS through the Fast2SMS API.

## Core Data Model

- `User`: authentication fields, role, health profile, emergency contact, and family member details.
- `Prescription`: one prescription event connecting a patient, an organisation user, and the medicines created under that prescription.
- `Medicine`: medicine name, quantity, date range, timing slots, daily taken flags, and adherence counters.
- `Notification`: reminder and alert records for medicine reminders, missed doses, course expiry, and new prescriptions.
- `MedDatabase`: the searchable medicine information catalog used during prescribing and lookup.

## API Surface

The backend is organized by domain:

- `/api/auth` for signup and signin
- `/api/prescriptions` for prescription creation and history
- `/api/medicines` for daily schedules, stats, adherence actions, and notification test triggers
- `/api/notifications` for notification history and read-state actions
- `/api/profile` for patient profile management
- `/api/med-database` for medicine catalog search and maintenance
- `/api/ocr` for OCR extraction
- `/api/admin` for user listing and role changes

## Repository Layout

```text
zignasa/
|-- client/
|   |-- public/
|   |-- src/
|   |   |-- components/
|   |   |-- hooks/
|   |   |-- utils/
|   |   |-- App.jsx
|   |   |-- main.jsx
|   |   `-- index.css
|   |-- package.json
|   `-- vite.config.js
|-- server/
|   |-- models/
|   |-- routes/
|   |-- services/
|   |-- utils/
|   |-- seedMedicines.js
|   |-- server.js
|   `-- package.json
`-- README.md
```

## How To Run The Repo

There is no root workspace script at the moment, so run the frontend and backend in separate terminals.

### Prerequisites

- A recent Node.js LTS release with npm
- A MongoDB connection string, either from MongoDB Atlas or a local MongoDB instance
- Internet access if you want OCR, translation fallback, or SMS integrations to work

### 1. Install dependencies

Backend:

```bash
cd server
npm install
```

Frontend:

```bash
cd client
npm install
```

### 2. Create environment files

Create `server/.env`:

```env
DB_URL=mongodb://127.0.0.1:27017/zignasa
JWT_SECRET=replace_this_with_a_real_secret
PORT=4000
OCR_SPACE_API_KEY=your_ocr_space_api_key
FAST2SMS_API_KEY=your_fast2sms_key
NOTIFICATION_POLL_INTERVAL_MS=15000
```

Create `client/.env`:

```env
VITE_API_URL=http://localhost:4000
```

Notes:

- `PORT=4000` is the safest local choice because several client components assume the API is on port `4000`.
- `FAST2SMS_API_KEY` is optional if you only want notification records in MongoDB and do not need SMS delivery.
- `OCR_SPACE_API_KEY` should be set if you want OCR to be reliable for local or shared use.
- The SMS utility currently normalizes Indian mobile numbers, so the SMS flow is India-specific in its current form.

### 3. Seed the medicine catalog

This step is optional but recommended because the prescribing flow and medicine database are much more useful with seeded catalog data.

```bash
cd server
node seedMedicines.js
```

### 4. Start the backend

```bash
cd server
node server.js
```

The backend exposes:

- API root: `http://localhost:4000/`
- Health check: `http://localhost:4000/health`

### 5. Start the frontend

```bash
cd client
npm run dev
```

Vite will usually start the app on:

- `http://localhost:5173`

### 6. Test the main flows

- Sign up a patient account from the main app.
- Open the app and verify the patient can access the home, medicines, prescriptions, profile, and reports screens.
- Seeded catalog data should appear on the medicine database page.
- If you want to test prescription authoring, promote a user to `organisation` through the admin flow or the admin API.
- If you want to test SMS reminders, configure `FAST2SMS_API_KEY` and use a valid Indian mobile number in the user profile.

## Current Tech Stack

- Frontend: React 19, React Router, Vite, Tailwind CSS 4, Axios, Chart.js, jsPDF
- Backend: Node.js, Express, Mongoose, JWT, node-cron
- Database: MongoDB
- External services: OCR.space, Fast2SMS, MyMemory, LibreTranslate

## Important Implementation Notes

- The app uses JWTs stored in `localStorage` for client session state.
- Cron jobs and the notification worker run inside the main backend process, not as a separate worker deployment.
- The admin flow is lightweight and suited to local or prototype usage in its current form.
- Some frontend files still use hard-coded localhost API URLs, so keeping the backend on port `4000` avoids mismatches during local development.
- The repo currently has no automated test suite or root-level run script.

## Suggested TODO

These are the most relevant next features and platform improvements based on the current codebase.

- Add refill reminders and low-stock estimation based on quantity, timing slots, and prescription duration.
- Add a caregiver and family dashboard so relatives can monitor adherence for dependents.
- Upgrade OCR from raw text extraction to structured medicine parsing with confidence scores and manual review.
- Add multi-channel notifications such as in-app inbox, push notifications, email, and WhatsApp alongside SMS.
- Add doctor-facing adherence insights so organisations can see patients with repeated missed doses.
- Add medicine interaction checks and allergy warnings using profile data plus medicine metadata.
- Replace the current lightweight admin flow with real server-side RBAC, protected admin routes, and audit logs.
- Standardize all frontend API calls around `VITE_API_URL` so the app can run cleanly on any backend host or port.
- Split background jobs into a dedicated worker process for better production reliability and easier scaling.
- Add automated tests for auth, prescribing, adherence tracking, cron logic, and notification delivery.
- Add `.env.example` files and a root script or Docker Compose setup for one-command local startup.
- Add observability for cron runs, SMS failures, OCR failures, and notification queue health.
