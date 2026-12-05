# StockPulse — Full-Stack Inventory Management System

[![.NET 9](https://img.shields.io/badge/.NET-9.0-512BD4?logo=dotnet&logoColor=white)](https://dotnet.microsoft.com/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-16-4169E1?logo=postgresql&logoColor=white)](https://www.postgresql.org/)
[![JavaScript](https://img.shields.io/badge/Frontend-Vanilla%20ES%20JS%20%2B%20Vite-F7DF1E?logo=javascript&logoColor=black)](https://vitejs.dev/)
[![Architecture](https://img.shields.io/badge/Architecture-Clean%20%2B%20CQRS-0EA5E9)](#architecture)

**StockPulse** is a full-stack inventory control and warehouse audit system built with **ASP.NET Core 9** (Clean Architecture, CQRS with MediatR, FluentValidation, Entity Framework Core, PostgreSQL) and a **modern modular JavaScript** frontend bundled with Vite.

---

## Key Engineering Highlights

- **Clean Architecture & Rich Domain Model**: Business invariants—such as negative stock prevention, SKU normalization, and stock movement creation—are encapsulated directly inside domain entities (`Product`, `Category`, `StockTransaction`, `User`) rather than scattered across controllers or handlers.
- **CQRS & Validation Pipeline**: Decoupled commands and queries via `MediatR`, backed by a `FluentValidation` pipeline behavior and explicit `IUnitOfWork` transaction boundaries.
- **Immutable Stock Audit Ledger**: Every opening balance, `StockIn`, and `StockOut` event writes an audit record capturing `Quantity`, `BalanceAfter`, `PerformedBy`, `Notes`, and UTC timestamp.
- **Database Integrity & Concurrency**:
  - Filtered unique index on `Products.SKU` (`"IsDeleted" = false`) so soft-deleted SKUs can be safely reused.
  - Optimistic concurrency checks (`ConcurrencyStamp`) on `Product` updates to protect against race conditions.
  - Guarded category deletion preventing orphaned active products.
- **Security & Authentication**:
  - Salted **PBKDF2-SHA256** password hashing (`100,000` iterations) with constant-time verification.
  - **JWT Bearer** authentication with Role-Based Access Control (`Admin` for catalog/stock mutations, `User` for read-only analytics) and registration support.
  - Production-safe global exception middleware returning **RFC 7807 `ProblemDetails`** without leaking internal stack traces.
- **Modern JavaScript Frontend**:
  - Zero-framework modular ES6+ UI featuring reactive state management, light/dark themes, custom SVG charts, debounced SKU/name search, stock status filtering, CSV export, and modal workflows.

---

## Architecture

```mermaid
flowchart LR
    UI["JavaScript SPA (Vite / ES Modules)"] -->|REST + JWT| API["ASP.NET Core 9 API"]
    API -->|MediatR Commands & Queries| APP["Application Layer (CQRS + FluentValidation)"]
    APP -->|Domain Rules & Invariants| DOM["Domain Layer (Entities & Exceptions)"]
    APP -->|Repository & UoW Interfaces| INF["Infrastructure Layer (EF Core + Npgsql + PBKDF2 + JWT)"]
    INF -->|SQL / Migrations| DB[("PostgreSQL")]
```

### Project Structure

```text
Inventory-Management/
├── InventoryManagementAPI.Domain/          # Entities, enums, domain exceptions & invariants
├── InventoryManagementAPI.Application/     # CQRS commands/queries, DTOs, validators, interfaces
├── InventoryManagementAPI.Infrastructure/  # EF Core DbContext, migrations, repositories, JWT & PBKDF2
├── InventoryManagementAPI.API/             # Controllers, ProblemDetails middleware, Swagger, SPA static host
├── InventoryManagementAPI.Tests/           # xUnit test suite (domain, handlers, security, config)
├── frontend/                               # Modular JavaScript + Vite frontend application
├── Dockerfile                              # Multi-stage build (Node 22 + .NET 9 SDK + ASP.NET Runtime)
├── docker-compose.yml                      # Local PostgreSQL + full-stack container setup
└── render.yaml                             # 1-click Render Blueprint (Free Web Service + PostgreSQL)
```

---

## Getting Started

### Option 1: Docker Compose (Fastest)

```bash
docker compose up --build
```

Then open:
- **Web App**: `http://localhost:8080`
- **Swagger UI**: `http://localhost:8080/swagger`
- **Health Check**: `http://localhost:8080/health`

### Option 2: Run Locally (.NET 9 + PostgreSQL + Vite)

#### Prerequisites
- [.NET 9 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)
- [PostgreSQL 14+](https://www.postgresql.org/download/)
- [Node.js 20+](https://nodejs.org/)

#### 1. Configure Database Connection
Update `ConnectionStrings:DefaultConnection` in `InventoryManagementAPI.API/appsettings.json` (or set `DATABASE_URL`):

```json
"ConnectionStrings": {
  "DefaultConnection": "Host=localhost;Port=5432;Database=InventoryManagementDB;Username=postgres;Password=postgres"
}
```

#### 2. Build Frontend & Run Backend

```bash
cd frontend
npm install
npm run build:api
cd ..

dotnet run --project InventoryManagementAPI.API
```

The API automatically applies EF Core migrations and seeds demo users, categories, products, and sample stock transactions on startup.

For frontend hot-reload during development:

```bash
cd frontend
npm run dev
```

Vite serves the UI at `http://localhost:5173` and proxies `/api` requests to `http://localhost:5000`.

---

## Demo Accounts & Permissions

| Role | Username | Password | Capabilities |
| :--- | :--- | :--- | :--- |
| **Admin** | `admin` | `Admin123!` | Full CRUD on products & categories, Stock In / Stock Out operations |
| **User** | `user` | `User123!` | Read-only access to dashboard analytics, catalog, and audit ledger |

New accounts created via **Create Account** (`POST /api/auth/register`) are assigned the `User` role by default.

---

## API Endpoints

| Group | Method & Route | Auth | Description |
| :--- | :--- | :--- | :--- |
| **Auth** | `POST /api/auth/login` | Public | Authenticate and receive a JWT token |
| | `POST /api/auth/register` | Public | Register a new `User` account |
| | `GET /api/auth/me` | Authenticated | Return current user identity and role |
| **Dashboard** | `GET /api/dashboard/summary` | Authenticated | KPIs, category valuation breakdown, low-stock alerts, recent activity |
| **Categories** | `GET /api/categories` | Authenticated | List all active categories with product counts |
| | `POST /api/categories` | `Admin` | Create a new category |
| | `PUT /api/categories/{id}` | `Admin` | Update a category |
| | `DELETE /api/categories/{id}` | `Admin` | Soft-delete an empty category |
| **Products** | `GET /api/products` | Authenticated | Paged list with `searchName`, `searchSku`, `categoryId`, `stockStatus`, `sortBy` |
| | `GET /api/products/{id}` | Authenticated | Fetch single product details |
| | `POST /api/products` | `Admin` | Create product (records opening `StockIn` audit entry if initial stock > 0) |
| | `PUT /api/products/{id}` | `Admin` | Update product details and low-stock threshold |
| | `DELETE /api/products/{id}` | `Admin` | Soft-delete product (preserves transaction history) |
| **Inventory** | `POST /api/products/{id}/stock-in` | `Admin` | Add stock units and log `StockIn` transaction |
| | `POST /api/products/{id}/stock-out` | `Admin` | Deduct stock units with insufficient-stock protection |
| | `GET /api/products/{id}/transactions` | Authenticated | Product-specific stock movement history |
| | `GET /api/transactions` | Authenticated | Global paged stock audit ledger |
| **Ops** | `GET /health` | Public | API and PostgreSQL connectivity health check |

---

## Running Tests

```bash
dotnet test
```

The `InventoryManagementAPI.Tests` suite covers domain invariants, pagination clamping, CQRS command handlers, PBKDF2 password hashing, and cloud `DATABASE_URL` URI normalization.

---

## Free Cloud Deployment (Render)

This repository includes a production multi-stage `Dockerfile` and a `render.yaml` Blueprint configured for Render's free tier:

1. Push this repository to GitHub.
2. In [Render](https://render.com), choose **New + -> Blueprint** and select the repository.
3. Render automatically provisions:
   - A free **PostgreSQL** database (`stockpulse-db`)
   - A free **Docker Web Service** (`stockpulse-inventory`) wired with `DATABASE_URL`, auto-generated `JWT_SECRET`, and `/health` health checks.

> Both `postgres://` and `postgresql://` URIs (used by Render, Neon, Supabase, and Railway) are automatically normalized at startup by `ConnectionStringHelper`.
