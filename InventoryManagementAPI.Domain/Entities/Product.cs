using InventoryManagementAPI.Domain.Enums;
using InventoryManagementAPI.Domain.Exceptions;

namespace InventoryManagementAPI.Domain.Entities;

public class Product
{
    public const int DefaultLowStockThreshold = 10;

    public Guid Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Description { get; private set; } = string.Empty;
    public string SKU { get; private set; } = string.Empty;
    public decimal Price { get; private set; }
    public int QuantityInStock { get; private set; }
    public int LowStockThreshold { get; private set; } = DefaultLowStockThreshold;
    public Guid CategoryId { get; private set; }
    public bool IsDeleted { get; private set; }
    public DateTime CreatedAt { get; private set; }
    public DateTime UpdatedAt { get; private set; }
    public Guid ConcurrencyStamp { get; private set; } = Guid.NewGuid();

    public Category Category { get; private set; } = null!;
    public ICollection<StockTransaction> Transactions { get; private set; } = new List<StockTransaction>();

    private Product()
    {
    }

    public static Product Create(
        string name,
        string? description,
        string sku,
        decimal price,
        int initialQuantity,
        Guid categoryId,
        int lowStockThreshold = DefaultLowStockThreshold)
    {
        ValidateCoreFields(name, sku, price, categoryId, lowStockThreshold);

        if (initialQuantity < 0)
            throw new DomainException("Initial stock quantity cannot be negative.");

        var now = DateTime.UtcNow;
        return new Product
        {
            Id = Guid.NewGuid(),
            Name = name.Trim(),
            Description = description?.Trim() ?? string.Empty,
            SKU = NormalizeSku(sku),
            Price = price,
            QuantityInStock = initialQuantity,
            LowStockThreshold = lowStockThreshold,
            CategoryId = categoryId,
            IsDeleted = false,
            CreatedAt = now,
            UpdatedAt = now,
            ConcurrencyStamp = Guid.NewGuid()
        };
    }

    public void UpdateDetails(
        string name,
        string? description,
        string sku,
        decimal price,
        Guid categoryId,
        int lowStockThreshold)
    {
        ValidateCoreFields(name, sku, price, categoryId, lowStockThreshold);

        Name = name.Trim();
        Description = description?.Trim() ?? string.Empty;
        SKU = NormalizeSku(sku);
        Price = price;
        CategoryId = categoryId;
        LowStockThreshold = lowStockThreshold;
        UpdatedAt = DateTime.UtcNow;
        ConcurrencyStamp = Guid.NewGuid();
    }

    public StockTransaction AddStock(int quantity, string? notes, string? performedBy = null)
    {
        if (quantity <= 0)
            throw new DomainException("Stock quantity must be greater than zero.");

        QuantityInStock += quantity;
        UpdatedAt = DateTime.UtcNow;
        ConcurrencyStamp = Guid.NewGuid();

        return StockTransaction.Create(
            Id,
            TransactionType.StockIn,
            quantity,
            QuantityInStock,
            notes,
            performedBy);
    }

    public StockTransaction RemoveStock(int quantity, string? notes, string? performedBy = null)
    {
        if (quantity <= 0)
            throw new DomainException("Stock quantity must be greater than zero.");

        if (QuantityInStock < quantity)
            throw new DomainException($"Cannot remove {quantity} units. Available stock is only {QuantityInStock}.");

        QuantityInStock -= quantity;
        UpdatedAt = DateTime.UtcNow;
        ConcurrencyStamp = Guid.NewGuid();

        return StockTransaction.Create(
            Id,
            TransactionType.StockOut,
            quantity,
            QuantityInStock,
            notes,
            performedBy);
    }

    public void MarkDeleted()
    {
        if (IsDeleted)
            return;

        IsDeleted = true;
        UpdatedAt = DateTime.UtcNow;
        ConcurrencyStamp = Guid.NewGuid();
    }

    public static string NormalizeSku(string sku) => sku.Trim().ToUpperInvariant();

    private static void ValidateCoreFields(string name, string sku, decimal price, Guid categoryId, int lowStockThreshold)
    {
        if (string.IsNullOrWhiteSpace(name))
            throw new DomainException("Product name cannot be empty.");

        if (string.IsNullOrWhiteSpace(sku))
            throw new DomainException("Product SKU cannot be empty.");

        if (price < 0)
            throw new DomainException("Product price cannot be negative.");

        if (categoryId == Guid.Empty)
            throw new DomainException("A valid category is required.");

        if (lowStockThreshold < 0)
            throw new DomainException("Low stock threshold cannot be negative.");
    }
}
