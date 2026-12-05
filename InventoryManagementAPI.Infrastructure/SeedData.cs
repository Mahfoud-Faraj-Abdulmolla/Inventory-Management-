using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Domain.Entities;
using InventoryManagementAPI.Domain.Enums;
using InventoryManagementAPI.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagementAPI.Infrastructure;

public static class SeedData
{
    public static async Task SeedDatabaseAsync(ApplicationDbContext context, IPasswordHasher passwordHasher)
    {
        if (!await context.Users.AnyAsync())
        {
            var users = new[]
            {
                User.Create("admin", "System Administrator", passwordHasher.Hash("Admin123!"), UserRole.Admin),
                User.Create("user", "Inventory Viewer", passwordHasher.Hash("User123!"), UserRole.User)
            };

            await context.Users.AddRangeAsync(users);
            await context.SaveChangesAsync();
        }

        if (await context.Categories.IgnoreQueryFilters().AnyAsync() ||
            await context.Products.IgnoreQueryFilters().AnyAsync())
        {
            return;
        }

        var categories = new[]
        {
            Category.Create("Electronics", "Electronic devices and accessories"),
            Category.Create("Clothing", "Men's and women's clothing"),
            Category.Create("Home & Garden", "Home improvement and garden supplies"),
            Category.Create("Sports & Outdoors", "Sports equipment and outdoor gear"),
            Category.Create("Books", "Books and publications")
        };

        await context.Categories.AddRangeAsync(categories);
        await context.SaveChangesAsync();

        var products = new[]
        {
            Product.Create("Smartphone Pro Max", "Latest smartphone with advanced features", "SPM-2026-001", 999.99m, 50, categories[0].Id, 15),
            Product.Create("Laptop UltraSlim", "Lightweight laptop for professionals", "LAP-US-002", 1299.99m, 8, categories[0].Id, 10),
            Product.Create("Wireless Earbuds", "Premium wireless earbuds with noise cancellation", "WE-NCD-003", 149.99m, 100, categories[0].Id, 20),
            Product.Create("Cotton T-Shirt", "100% cotton comfortable t-shirt", "CTS-TS-004", 29.99m, 200, categories[1].Id, 25),
            Product.Create("Denim Jeans", "Classic blue denim jeans", "DNM-JNS-005", 59.99m, 150, categories[1].Id, 20),
            Product.Create("Garden Tool Set", "Complete garden tool set with 10 pieces", "GDN-TLS-006", 89.99m, 6, categories[2].Id, 10),
            Product.Create("Outdoor Tent", "4-person waterproof camping tent", "OUT-TNT-007", 199.99m, 40, categories[3].Id, 10),
            Product.Create("Basketball", "Official size basketball for indoor/outdoor", "BSK-BLL-008", 39.99m, 75, categories[3].Id, 15),
            Product.Create("Programming Book", "Complete guide to C# and .NET", "BK-CSP-009", 49.99m, 60, categories[4].Id, 10),
            Product.Create("Database Design Book", "Advanced database design patterns", "BK-DBS-010", 59.99m, 0, categories[4].Id, 10)
        };

        await context.Products.AddRangeAsync(products);
        await context.SaveChangesAsync();

        var transactions = new List<StockTransaction>
        {
            StockTransaction.Create(products[0].Id, TransactionType.StockIn, 50, 50, "Initial stock for Smartphone Pro Max", "admin", DateTime.UtcNow.AddDays(-10)),
            StockTransaction.Create(products[1].Id, TransactionType.StockIn, 12, 12, "Initial stock for Laptop UltraSlim", "admin", DateTime.UtcNow.AddDays(-9)),
            StockTransaction.Create(products[1].Id, TransactionType.StockOut, 4, 8, "Dispatched to enterprise client", "admin", DateTime.UtcNow.AddDays(-3)),
            StockTransaction.Create(products[2].Id, TransactionType.StockIn, 100, 100, "Initial stock for Wireless Earbuds", "admin", DateTime.UtcNow.AddDays(-8)),
            StockTransaction.Create(products[3].Id, TransactionType.StockIn, 200, 200, "Initial stock for Cotton T-Shirt", "admin", DateTime.UtcNow.AddDays(-7)),
            StockTransaction.Create(products[4].Id, TransactionType.StockIn, 150, 150, "Initial stock for Denim Jeans", "admin", DateTime.UtcNow.AddDays(-6)),
            StockTransaction.Create(products[5].Id, TransactionType.StockIn, 6, 6, "Initial stock for Garden Tool Set", "admin", DateTime.UtcNow.AddDays(-5)),
            StockTransaction.Create(products[6].Id, TransactionType.StockIn, 40, 40, "Initial stock for Outdoor Tent", "admin", DateTime.UtcNow.AddDays(-4)),
            StockTransaction.Create(products[7].Id, TransactionType.StockIn, 75, 75, "Initial stock for Basketball", "admin", DateTime.UtcNow.AddDays(-3)),
            StockTransaction.Create(products[8].Id, TransactionType.StockIn, 60, 60, "Initial stock for Programming Book", "admin", DateTime.UtcNow.AddDays(-2)),
            StockTransaction.Create(products[9].Id, TransactionType.StockIn, 10, 10, "Initial stock for Database Design Book", "admin", DateTime.UtcNow.AddDays(-5)),
            StockTransaction.Create(products[9].Id, TransactionType.StockOut, 10, 0, "Fulfilled university bulk order", "admin", DateTime.UtcNow.AddDays(-1))
        };

        await context.StockTransactions.AddRangeAsync(transactions);
        await context.SaveChangesAsync();
    }
}
