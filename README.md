# InventoryManagementAPI

A professional, production-ready ASP.NET Core 9 Web API built with Clean Architecture, CQRS, MediatR, and EF Core with PostgreSQL.

---

## Features

- **Clean Architecture**: Clear layer separation (`Domain`, `Application`, `Infrastructure`, `API`).
- **CQRS Pattern**: Decoupled commands and queries using `MediatR`.
- **Validation**: FluentValidation pipeline behavior validating all incoming requests.
- **Product Management**: Pagination, search by name/SKU, and category filtering.
- **Inventory Tracking**: Stock-in and stock-out operations with negative stock prevention and complete audit logs (`StockTransaction`).
- **Soft Deletion**: Global query filters ensuring deleted entities are excluded from normal queries.
- **Security**: JWT Authentication and Role-Based Authorization (`Admin`, `User`).
- **Error Handling**: Global exception handling middleware returning RFC 7807 `ProblemDetails`.
- **Swagger / OpenAPI**: Configured with JWT Bearer scheme and set to launch automatically on start.

---

## Project Structure

```text
InventoryManagementAPI/
├── InventoryManagementAPI.Domain/          # Core Domain Entities & Enums
│   ├── Entities/                           # Product, Category, StockTransaction
│   └── Enums/                              # TransactionType
├── InventoryManagementAPI.Application/     # CQRS, MediatR, DTOs & Validation
│   ├── Categories/                         # Category Commands, Queries & DTOs
│   ├── Products/                           # Product Commands, Queries & DTOs
│   ├── Inventory/                          # Stock Operations & History
│   └── Common/                             # Interfaces, Behaviors, Exceptions
├── InventoryManagementAPI.Infrastructure/  # EF Core, PostgreSQL & JWT
│   ├── Persistence/                        # DbContext, EF Configurations & Migrations
│   ├── Repositories/                       # Repository Implementations
│   └── Authentication/                     # JWT Token Generator & Settings
└── InventoryManagementAPI.API/             # Controllers & API Config
    ├── Controllers/                        # Auth, Categories, Products
    ├── Extensions/                         # Swagger Configuration
    └── Middleware/                         # Global Exception Middleware
```

---

## Prerequisites

- [.NET 9 SDK](https://dotnet.microsoft.com/download/dotnet/9.0)
- [PostgreSQL](https://www.postgresql.org/download/) (Running on localhost port `5432` by default)

---

## Database Configuration & Migration

Update the connection string in `InventoryManagementAPI.API/appsettings.json` if your PostgreSQL credentials differ:

```json
"ConnectionStrings": {
  "DefaultConnection": "Host=localhost;Database=InventoryDb;Username=postgres;Password=postgres"
}
```

Apply database migrations:

```bash
dotnet ef database update --project InventoryManagementAPI.Infrastructure --startup-project InventoryManagementAPI.API
```

---

## How to Run

1. Clone or download the repository.
2. Open terminal in the solution directory and run:

```bash
dotnet run --project InventoryManagementAPI.API
```

3. The browser will automatically open Swagger UI at:
   `http://localhost:5000/swagger/index.html` (or `https://localhost:7001/swagger/index.html`).

---

## Authentication & Demo Credentials

The API is secured with JWT Token Authentication.

### Demo Credentials

| Role  | Username | Password   | Permissions |
| :---- | :------- | :--------- | :---------- |
| Admin | `admin`  | `Admin123!`| Full CRUD & Stock Operations |
| User  | `user`   | `User123!` | Read-Only Access |

### How to Authenticate in Swagger

1. Call `POST /api/auth/login` with demo credentials.
2. Copy the returned `token`.
3. Click the **Authorize** button at the top right of Swagger UI.
4. Paste the `token` directly into the text box and click **Authorize**.

---

## API Endpoints

### Authentication
- `POST /api/auth/login` - Authenticate user and retrieve JWT token.

### Categories
- `GET /api/categories` - Get all categories.
- `POST /api/categories` - Create category (*Admin*).
- `PUT /api/categories/{id}` - Update category (*Admin*).
- `DELETE /api/categories/{id}` - Soft delete category (*Admin*).

### Products
- `GET /api/products` - Get paged products (supports `searchName`, `searchSku`, `categoryId`, `pageNumber`, `pageSize`).
- `GET /api/products/{id}` - Get product by ID.
- `POST /api/products` - Create product (*Admin*).
- `PUT /api/products/{id}` - Update product (*Admin*).
- `DELETE /api/products/{id}` - Soft delete product (*Admin*).

### Inventory & Transactions
- `POST /api/products/{id}/stock-in` - Add stock quantity (*Admin*).
- `POST /api/products/{id}/stock-out` - Remove stock quantity (*Admin*).
- `GET /api/products/{id}/transactions` - Get stock transaction history for a product.

---

## Business Rules

1. **SKU Uniqueness**: SKU must be unique across non-deleted products.
2. **Category Required**: Product creation requires a valid non-deleted category.
3. **Stock Control**: Stock-out quantity cannot exceed currently available stock.
4. **Validation**: Non-negative prices and positive stock change quantities enforced via FluentValidation.
5. **Soft Deletes**: Queries filter out soft-deleted products and categories globally.
