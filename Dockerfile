# Stage 1: Build JavaScript frontend
FROM node:22-alpine AS frontend-build
WORKDIR /src/frontend
COPY frontend/package*.json ./
RUN npm ci --no-audit --no-fund
COPY frontend/ ./
RUN npm run build

# Stage 2: Restore, build, and publish .NET 9 backend
FROM mcr.microsoft.com/dotnet/sdk:9.0 AS backend-build
WORKDIR /src
COPY InventoryManagementAPI.sln ./
COPY InventoryManagementAPI.Domain/InventoryManagementAPI.Domain.csproj InventoryManagementAPI.Domain/
COPY InventoryManagementAPI.Application/InventoryManagementAPI.Application.csproj InventoryManagementAPI.Application/
COPY InventoryManagementAPI.Infrastructure/InventoryManagementAPI.Infrastructure.csproj InventoryManagementAPI.Infrastructure/
COPY InventoryManagementAPI.API/InventoryManagementAPI.API.csproj InventoryManagementAPI.API/
COPY InventoryManagementAPI.Tests/InventoryManagementAPI.Tests.csproj InventoryManagementAPI.Tests/
RUN dotnet restore
COPY . .
COPY --from=frontend-build /src/frontend/dist/ ./InventoryManagementAPI.API/wwwroot/
RUN dotnet publish InventoryManagementAPI.API/InventoryManagementAPI.API.csproj -c Release -o /app/publish --no-restore

# Stage 3: Runtime
FROM mcr.microsoft.com/dotnet/aspnet:9.0 AS runtime
WORKDIR /app
ENV ASPNETCORE_ENVIRONMENT=Production
ENV PORT=8080
EXPOSE 8080
COPY --from=backend-build /app/publish .
ENTRYPOINT ["dotnet", "InventoryManagementAPI.API.dll"]
