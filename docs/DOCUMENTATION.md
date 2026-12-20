# CareSync: Clinic Management Dashboard (Assignment 3)

## 1. Project Requirements Document (PRD)
**Problem:** Small clinics manage patients and appointments on paper, causing double bookings and lost records.
**Goal:** A responsive web dashboard to manage patients, doctors and appointments from one place.
**Users:** Admin (full access incl. delete) and Receptionist (create and update, no delete).
**Functional requirements**
- FR1 Secure login (JWT, 1 hour)
- FR2 Dashboard: patients, doctors, today's appointments, revenue, 7-day chart, status breakdown
- FR3 Patients: card grid, live search, profile view, add, delete (admin)
- FR4 Doctors: cards with department, days and fee
- FR5 Appointments: book (fee taken from doctor), double-booking blocked, status update
- FR6 Responsive layout (phone, tablet, desktop) with collapsible sidebar
- FR7 Logout and auto-logout on expired token
**Non-functional:** hashed passwords, validated input, fast queries (indexes), accessible labels, works on Chrome, Edge, Safari.
**Out of scope:** online payment, SMS, medical records, file upload.

## 2. Tech Stack and Flow
| Layer | Tool | Reason |
|---|---|---|
| Frontend | React 18 + Vite | Fast component UI |
| Routing | React Router 6 | Pages and route guard |
| UI | Bootstrap 5.3 + CSS variables | Responsive grid |
| Charts | Recharts | React charts |
| Icons | Lucide React | Professional line icons, no emoji |
| Backend | Node.js + Express 4 | REST API |
| Database | MySQL 8 (mysql2 driver, pooled) | Relational data, constraints |
| Auth | JWT + bcryptjs (12 rounds) | Stateless, safe hashes |
| Security | helmet, cors, express-rate-limit, express-validator | Hardening |
| Testing | Jest + Supertest (db mocked) | Fast unit tests, no DB needed |

Flow: React page -> `api()` fetch + Bearer token -> Express middleware (helmet, CORS, rate limit, validator, `auth`, `admin`) -> handler -> MySQL pool (prepared `?` queries) -> JSON -> React state -> UI.

## 3. Design Document
**Layout:** fixed left sidebar with grouped sections (MAIN, CLINIC), sticky top bar with page title, breadcrumb and user role, card grids for people, tables for records. Below 992 px the sidebar becomes a slide-in drawer opened by a menu button.
**Fonts:** Plus Jakarta Sans 600/700 (headings), Inter 400/500/600 (body).
**Colours (2026 clinical palette):**
| Role | Hex |
|---|---|
| Primary (teal) | #0D9488 |
| Sidebar navy | #0B2545 |
| Secondary (indigo) | #6366F1 |
| Warning amber | #D97706 |
| Background | #F4F7FA |
| Text | #0F172A |
| Muted text | #64748B |
| Border | #E2E8F0 |
| Danger | #DC2626 |
| Success | #16A34A |
**Icons:** Lucide line icons only (LayoutDashboard, Users, Stethoscope, CalendarDays, Wallet, MapPin, Phone, Search, Plus, Trash2, Menu, LogOut, HeartPulse). No emoji, one set.
**Responsive rules:** 1 card per row on phones, 2 on tablets, 4 on large screens. Tables scroll horizontally inside their panel.
**Design limitations**
- Avatars are coloured initials (no photo upload)
- No pagination (suits a small clinic)
- Doctors are read-only in the UI; patients cannot be edited, only added or deleted
- No dark mode, English only, PKR only
- One appointment slot per doctor per exact time (no duration logic)
- Token kept in sessionStorage (see Security)

## 4. Database Design (MySQL, `caresync`)
- **users**(id PK, name, email UNIQUE, password_hash, role ENUM admin/receptionist)
- **departments**(id PK, name UNIQUE)
- **doctors**(id PK, name, department_id FK, phone, fee >= 0, available_days)
- **patients**(id PK, name, gender ENUM, dob, blood_group ENUM, phone, email, city, created_at; indexes on name, city)
- **appointments**(id PK, patient_id FK CASCADE, doctor_id FK, appt_date, appt_time, reason, status ENUM scheduled/completed/cancelled, fee; indexes on appt_date and (doctor_id, appt_date, appt_time))

Relations: departments 1-N doctors; patients 1-N appointments; doctors 1-N appointments (patients and doctors are many-to-many through appointments). Fee is copied into the appointment so later fee changes do not alter history. Design is in 3NF. ENUM and CHECK constraints keep data valid. Full SQL: `backend/schema.sql`.

## 5. Security Flaws and Fixes
| # | Flaw / attack | Fix |
|---|---|---|
| 1 | SQL injection | Prepared statements (`?`) everywhere + validator (injection string returns 400, DB never called) |
| 2 | XSS | `escape()` on text input; React escapes output |
| 3 | Plain-text passwords | bcrypt, 12 rounds |
| 4 | Brute-force login | Rate limit 20 requests / 15 min |
| 5 | User enumeration | Single generic login error |
| 6 | Broken access control | `auth` + `admin` middleware (receptionist gets 403 on delete) |
| 7 | Double booking / race | Conflict check before insert, 409 response |
| 8 | Price tampering | Fee always read from the doctors table |
| 9 | Token abuse | JWT expires in 1 h, secret from `.env`, 401 triggers auto-logout |
| 10 | CORS abuse | Only CLIENT_URL allowed |
| 11 | Large payload DoS | JSON limit 10 KB |
| 12 | Missing headers | helmet |
| 13 | Secrets in code | DB password and JWT secret in `.env` (not committed) |
| 14 | Search abuse | Search text length capped, used as a parameter |
| 15 | Token theft via XSS (remaining risk) | sessionStorage for simplicity. Production: httpOnly Secure SameSite cookie + CSRF token |
| 16 | Default passwords | Change seeded passwords before real use |

## 6. Unit Testing
`cd backend && npm test`: 9 Jest + Supertest tests. The `db` module is mocked, so no MySQL is needed.
Wrong password (401), unknown user (401), correct login returns token (200), SQL injection string (400, DB not called), no token (401), receptionist delete forbidden (403), admin delete (200), invalid phone (400), double booking (409). Frontend component tests are not included.

## 7. Flow Document (every click and function)
| User action | Frontend function | API | Backend |
|---|---|---|---|
| Open site | `Guard` in App.jsx | none | none (no token redirects to /login) |
| Click Sign in | `handleLogin` | POST /auth/login | validate, `SELECT users`, bcrypt compare, sign JWT |
| Dashboard opens | `loadData` | GET /dashboard | `auth`, 3 aggregate queries |
| Click sidebar link | `NavLink` + `setOpen(false)` | none | none |
| Click menu icon (mobile) | `setOpen(true)` | none | none |
| Type in search | `setSearch` then debounced `loadData` | GET /patients?search= | `LIKE ?` query |
| Click Add patient | `setAdding(true)` | none | none |
| Save patient | `addPatient` | POST /patients | validate+escape, `INSERT patients` |
| Click View Profile | `setSel(patient)` | none | none (modal opens) |
| Click Delete patient | `deletePatient` | DELETE /patients/:id | `auth`, `admin`, `DELETE` (appointments cascade) |
| Click Book | `bookAppointment` | POST /appointments | read fee, conflict check, `INSERT` |
| Change status | `changeStatus` | PATCH /appointments/:id | validate, `UPDATE` |
| Click Logout | `handleLogout` | none | token cleared, redirect /login |
| Token expired | `api()` on 401 | any | `auth` returns 401, auto-logout |
