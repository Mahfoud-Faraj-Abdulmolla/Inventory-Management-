using InventoryManagementAPI.Domain.Entities;
using InventoryManagementAPI.Domain.Enums;
using InventoryManagementAPI.Infrastructure.Persistence;

namespace InventoryManagementAPI.Infrastructure;

public static class SeedData
{
    public static async Task SeedDatabaseAsync(ApplicationDbContext context)
    {
        // Check if database is already seeded
        if (context.Categories.Any() || context.Products.Any() || context.StockTransactions.Any())
        {
            return;
        }

        // Create categories
        var categories = new List<Category>
        {
            new Category
            {
                Id = Guid.NewGuid(),
                Name = "Electronics",
                Description = "Electronic devices and accessories",
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Category
            {
                Id = Guid.NewGuid(),
                Name = "Clothing",
                Description = "Men's and women's clothing",
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Category
            {
                Id = Guid.NewGuid(),
                Name = "Home & Garden",
                Description = "Home improvement and garden supplies",
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Category
            {
                Id = Guid.NewGuid(),
                Name = "Sports & Outdoors",
                Description = "Sports equipment and outdoor gear",
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Category
            {
                Id = Guid.NewGuid(),
                Name = "Books",
                Description = "Books and publications",
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            }
        };

        await context.Categories.AddRangeAsync(categories);
        await context.SaveChangesAsync();

        // Create products
        var products = new List<Product>
        {
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Smartphone Pro Max",
                Description = "Latest smartphone with advanced features",
                SKU = "SPM-2026-001",
                Price = 999.99m,
                QuantityInStock = 50,
                CategoryId = categories[0].Id,
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Laptop UltraSlim",
                Description = "Lightweight laptop for professionals",
                SKU = "LAP-US-002",
                Price = 1299.99m,
                QuantityInStock = 30,
                CategoryId = categories[0].Id,
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Wireless Earbuds",
                Description = "Premium wireless earbuds with noise cancellation",
                SKU = "WE-NCD-003",
                Price = 149.99m,
                QuantityInStock = 100,
                CategoryId = categories[0].Id,
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Cotton T-Shirt",
                Description = "100% cotton comfortable t-shirt",
                SKU = "CTS-TS-004",
                Price = 29.99m,
                QuantityInStock = 200,
                CategoryId = categories[1].Id,
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Denim Jeans",
                Description = "Classic blue denim jeans",
                SKU = "DNM-JNS-005",
                Price = 59.99m,
                QuantityInStock = 150,
                CategoryId = categories[1].Id,
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Garden Tool Set",
                Description = "Complete garden tool set with 10 pieces",
                SKU = "GDN-TLS-006",
                Price = 89.99m,
                QuantityInStock = 25,
                CategoryId = categories[2].Id,
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Outdoor Tent",
                Description = "4-person waterproof camping tent",
                SKU = "OUT-TNT-007",
                Price = 199.99m,
                QuantityInStock = 40,
                CategoryId = categories[3].Id,
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Basketball",
                Description = "Official size basketball for indoor/outdoor",
                SKU = "BSK-BLL-008",
                Price = 39.99m,
                QuantityInStock = 75,
                CategoryId = categories[3].Id,
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Programming Book",
                Description = "Complete guide to C# and .NET",
                SKU = "BK-CSP-009",
                Price = 49.99m,
                QuantityInStock = 60,
                CategoryId = categories[4].Id,
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            },
            new Product
            {
                Id = Guid.NewGuid(),
                Name = "Database Design Book",
                Description = "Advanced database design patterns",
                SKU = "BK-DBS-010",
                Price = 59.99m,
                QuantityInStock = 45,
                CategoryId = categories[4].Id,
                IsDeleted = false,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            }
        };

        await context.Products.AddRangeAsync(products);
        await context.SaveChangesAsync();

        // Create stock transactions
        var stockTransactions = new List<StockTransaction>
        {
            new StockTransaction
            {
                Id = Guid.NewGuid(),
                ProductId = products[0].Id,
                Type = TransactionType.StockIn,
                Quantity = 50,
                Notes = "Initial stock for Smartphone Pro Max",
                CreatedAt = DateTime.UtcNow.AddDays(-10)
            },
            new StockTransaction
            {
                Id = Guid.NewGuid(),
                ProductId = products[1].Id,
                Type = TransactionType.StockIn,
                Quantity = 30,
                Notes = "Initial stock for Laptop UltraSlim",
                CreatedAt = DateTime.UtcNow.AddDays(-9)
            },
            new StockTransaction
            {
                Id = Guid.NewGuid(),
                ProductId = products[2].Id,
                Type = TransactionType.StockIn,
                Quantity = 100,
                Notes = "Initial stock for Wireless Earbuds",
                CreatedAt = DateTime.UtcNow.AddDays(-8)
            },
            new StockTransaction
            {
                Id = Guid.NewGuid(),
                ProductId = products[3].Id,
                Type = TransactionType.StockIn,
                Quantity = 200,
                Notes = "Initial stock for Cotton T-Shirt",
                CreatedAt = DateTime.UtcNow.AddDays(-7)
            },
            new StockTransaction
            {
                Id = Guid.NewGuid(),
                ProductId = products[4].Id,
                Type = TransactionType.StockIn,
                Quantity = 150,
                Notes = "Initial stock for Denim Jeans",
                CreatedAt = DateTime.UtcNow.AddDays(-6)
            }
        };

        await context.StockTransactions.AddRangeAsync(stockTransactions);
        await context.SaveChangesAsync();
    }
}
