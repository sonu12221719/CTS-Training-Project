# MediCore — Healthcare Management Platform

MediCore is a full-stack hospital / clinic management system built with an **ASP.NET Core 10 Web API** backend, an **Angular 21** SPA frontend, and **SQL Server** for persistence. It provides role-based portals for Admins, Doctors, Patients, Pharmacists, Lab Technicians, and Finance Officers to manage appointments, electronic medical records (EMR), prescriptions, lab tests, pharmacy stock and billing in a single platform.

---

## Table of Contents

- [Features](#features)
- [Tech Stack](#tech-stack)
- [Architecture](#architecture)
- [Project Structure](#project-structure)
- [Roles & Permissions](#roles--permissions)
- [Getting Started](#getting-started)
- [Configuration](#configuration)
- [API Reference](#api-reference)
- [Screenshots](#screenshots)

---

## Features

- **Authentication & Authorization** — JWT-based login with refresh tokens, BCrypt password hashing, role-based route guards on the client and `[Authorize]` policies on the API.
- **Admin Console** — Aggregate dashboard with user counts, appointment pipeline, billing totals, and active-staff overview.
- **User Management** — Create / activate / deactivate staff accounts across six roles.
- **Patient Self-Registration** — Patients can create their own accounts; staff accounts are admin-created.
- **Appointment Workflow** — Booking, rescheduling, cancellation, completion, and per-status filters (Scheduled / Completed / Cancelled).
- **Doctor Schedules** — Doctors publish availability slots (morning / afternoon / evening) that patients can book against.
- **Electronic Medical Records (EMR)** — Diagnosis, treatment plan, prescriptions, and linked lab reports per patient visit.
- **Pharmacy** — Medicine catalogue with stock control, dispense against prescriptions, soft-delete / reactivate / permanent-delete.
- **Laboratory** — Lab test ordering, technician assignment, file upload of lab reports, downloadable PDFs.
- **Billing & Payments** — Generate bills from unpaid services (consults / labs / prescriptions), record payments, raise insurance claims.
- **Patient Documents** — Upload and manage ID Card / Insurance / Aadhaar / Passport documents per patient.
- **Audit Logs** — Every sensitive action is recorded for compliance.
- **Swagger / OpenAPI** — Interactive API explorer with Bearer-token support.

---

## Tech Stack

| Layer | Technology |
|-------|------------|
| Frontend | Angular 21, TypeScript 5.9, Tailwind CSS 4, RxJS, Angular SSR (Express) |
| Backend  | ASP.NET Core 10 (`net10.0`), C# |
| ORM      | Entity Framework Core 10 (Code-First Migrations) |
| Database | Microsoft SQL Server |
| Auth     | JWT Bearer tokens + Refresh tokens, BCrypt.Net-Next |
| Docs     | Swashbuckle (Swagger UI) + OpenAPI |
| Storage  | Local filesystem (`MediCore.Uploads/` for patient documents, `MediCore.App/public/uploads/lab-reports` for lab files) |

---

## Architecture

```
+--------------------+        HTTPS / JWT        +------------------------+        EF Core        +-----------------+
|   Angular 21 SPA   |  <---------------------> |  ASP.NET Core 10 API  |  <----------------->  |  SQL Server DB  |
|   (Client/)        |                          |  (MediCore.Api)       |                       |   MediCoreDB1   |
+--------------------+                          +------------------------+                       +-----------------+
                                                          |
                                                          v
                                                +------------------------+
                                                |  MediCore.Uploads      |
                                                |  - patient-documents/  |
                                                |  - lab-reports/        |
                                                +------------------------+
```

The API follows a layered design: **Controllers → Services (Interfaces) → Repositories → DbContext**, with DTO mapping in `MediCore.Api/Mapper` and domain entities + enums in `MediCore.Domain`.

---

## Project Structure

```
CTS Final/
├── CTS Final.sln
├── Client/                      # Angular 21 SPA (SSR-ready)
│   └── src/app/
│       ├── core/                # guards, interceptors, models, services
│       ├── features/            # admin, appointments, auth, billing,
│       │                        # dashboard, emr, lab, patients,
│       │                        # pharmacy, profile, schedule, users
│       └── shared/components/   # layout shell
├── MediCore.Api/                # ASP.NET Core Web API
│   ├── Controllers/             # 10 controllers (Auth, User, Patient, ...)
│   ├── DTOs/                    # Request/response contracts
│   ├── Mapper/                  # Entity <-> DTO mappers
│   ├── Migrations/              # EF Core migrations
│   ├── Repository/              # Data-access layer (interfaces + impls)
│   ├── Services/                # Business logic (interfaces + impls)
│   ├── Utilities/               # UploadStorage, helpers
│   ├── Program.cs               # DI, JWT, CORS, Swagger, EF setup
│   └── appsettings.json
├── MediCore.Domain/             # Shared domain library
│   ├── Data/MediCoreDbContext.cs
│   ├── Entities/                # User, Patient, Appointment, EMR,
│   │                            # Prescription, LabTest, Bill, ...
│   ├── Enums/                   # RoleOption, BillStatus, ...
│   └── Exceptions/
├── MediCore.App/public/         # Static assets (lab-report PDFs)
└── MediCore.Uploads/            # Uploaded patient documents
```

---

## Roles & Permissions

| Role            | Access Highlights |
|-----------------|-------------------|
| **Admin**            | Full system — user management, all patients, billing oversight |
| **Doctor**           | Own schedule, assigned patients, EMR authoring, prescriptions, lab orders |
| **Patient**          | Personal dashboard, book appointments, view EMR / lab results, pay bills |
| **Pharmacist**       | Pharmacy stock, dispense against prescriptions |
| **Lab_Technician**   | Lab test queue, upload reports |
| **Finance_Officer**  | Billing, payments, insurance claims |

Roles are enforced both client-side via `roleGuard` (see `Client/src/app/app.routes.ts`) and server-side via `[Authorize(Roles = ...)]` on each controller action.

---

## Getting Started

### Prerequisites

- [.NET 10 SDK](https://dotnet.microsoft.com/download)
- [Node.js 20+](https://nodejs.org/) and npm 11+
- [SQL Server](https://www.microsoft.com/en-us/sql-server) (Express edition is fine)

### 1. Clone & restore

```bash
git clone <repo-url>
cd "CTS Final"
```

### 2. Backend — `MediCore.Api`

Update the connection string in `MediCore.Api/appsettings.json` to match your local SQL Server instance:

```json
"DefaultConnection": "Server=<HOST>\\SQLEXPRESS; Database=MediCoreDB1; Trusted_Connection=true; TrustServerCertificate=true;"
```

Then run:

```bash
cd MediCore.Api
dotnet restore
dotnet run
```

The API starts on `http://localhost:5000` (or whatever port Kestrel chooses), automatically applies pending EF Core migrations on first run, and serves Swagger UI at `/swagger`.

### 3. Frontend — `Client`

```bash
cd Client
npm install
npm start
```

The Angular dev server runs on **http://localhost:4200**, which is the origin pre-configured in the API CORS policy.

---

## Configuration

Key settings in `MediCore.Api/appsettings.json`:

| Section | Purpose |
|---------|---------|
| `ConnectionStrings:DefaultConnection` | SQL Server connection string |
| `Jwt:SecretKey` / `Issuer` / `Audience` / `ExpiryMinutes` | JWT signing + lifetime |
| `Cors:AllowedOrigins` | Whitelisted SPA origins (default `http://localhost:4200`) |
| `LabReportStorage:LocalPath` | Where lab-report uploads are stored |
| `Uploads:RootPath` (optional) | Override root for patient-document uploads |

> Replace the default `Jwt:SecretKey` with a long random string before deploying.

---

## API Reference

Once the API is running, browse to **`/swagger`** for the full interactive reference. The endpoints are organised by feature:

- **Auth** — `/api/auth/login`, `/api/auth/refresh-token`
- **User** — `/api/user/register`, `/api/user/{userId}`, `/api/user/getAllDoctor`, ...
- **Patient** — `/api/Patient`
- **PatientDocument** — `/api/PatientDocument`
- **Appointment** — `/api/appointments`, `/api/appointments/{id}/reschedule`, `/cancel`, `/complete`
- **Schedule** — `/api/schedules`, `/api/schedules/{doctorId}`
- **EMR** — `/api/emr`, `/api/emr/patient/{patientId}/prescriptions`
- **Lab** — `/api/lab/tests`, `/api/lab/tests/{id}/report` (with `/download`)
- **Pharmacy** — `/api/pharmacy/medicines` (+ `/stock`, `/status`, `/reactivate`), `/api/pharmacy/dispense`
- **Billing** — `/api/billing/bills`, `/api/billing/payments`, `/api/billing/claims`

---

## Screenshots

### Authentication

#### Sign In
The MediCore landing page — secure JWT-backed login that routes users to their role-specific dashboard.

![Login](docs/screenshots/01-login.jpeg)

#### Patient Registration
Self-registration is restricted to patients. Staff accounts are created by an Admin from the User Management screen.

![Register](docs/screenshots/02-register.jpeg)

### Admin

#### Admin Dashboard
High-level KPIs — total users, today's appointments, lab queue, outstanding vs collected revenue, staff roster, and the appointment pipeline.

![Admin Dashboard](docs/screenshots/03-admin-dashboard.jpeg)

#### User Management
Create, search, and filter staff accounts across the six supported roles.

![User Management](docs/screenshots/04-user-management.jpeg)

#### Patient Records
Browse all registered patients, view their attached documents, edit or remove profiles.

![Patients](docs/screenshots/05-patients.jpeg)

#### Appointment Pipeline
Kanban-style board grouping appointments by Scheduled, Completed, and Cancelled. Admins can edit or delete any entry.

![Appointments Admin View](docs/screenshots/06-appointments-admin.jpeg)

#### Billing — Detail
Full bill breakdown with patient details, totals, payment history, and insurance claim status.

![Billing Detail](docs/screenshots/07-billing-detail.jpeg)

#### Billing — Create New Bill
Bill generation pulls unpaid consults, lab tests, and prescriptions for a selected patient.

![Billing Create](docs/screenshots/08-billing-create.jpeg)

#### Settings / Profile
Each user can update their name, email, and sign out from the profile dropdown.

![Settings](docs/screenshots/09-settings-profile.jpeg)

### Patient Portal

#### Patient Dashboard
Personalised view with upcoming appointments, bills, lab results, available doctors, and an identity-document uploader.

![Patient Dashboard](docs/screenshots/10-patient-dashboard.jpeg)

#### My Appointments
Patients see all their bookings filtered by status with one-click booking of new appointments.

![Patient Appointments](docs/screenshots/11-patient-appointments.jpeg)

#### Medical Records (EMR)
Diagnosis, treatment plan, issued prescriptions, and downloadable lab reports — all in one place.

![Medical Records](docs/screenshots/13-medical-records.jpeg)

### Doctor

#### Schedule Management
Doctors publish availability per day across Morning / Afternoon / Evening slots — patients book against these.

![Doctor Schedule](docs/screenshots/12-doctor-schedule.jpeg)

#### Patient Detail (Doctor View)
A doctor opening a patient sees their full appointment history grouped by status.

![Doctor Patient Detail](docs/screenshots/14-doctor-patient-detail.jpeg)

### API / Swagger

#### Swagger UI — Overview
Interactive OpenAPI explorer with JWT authorize support.

![Swagger Overview](docs/screenshots/15-swagger-api.jpeg)

#### Swagger UI — Pharmacy Endpoints
A closer look at the Pharmacy controller routes (CRUD, stock, dispense, prescriptions).

![Swagger Pharmacy](docs/screenshots/16-swagger-pharmacy.jpeg)

---

## License

This project was built as part of an academic / training capstone and is provided as-is for educational purposes.
