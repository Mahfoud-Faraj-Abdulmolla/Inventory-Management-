using InventoryManagementAPI.Domain.Enums;
using InventoryManagementAPI.Domain.Exceptions;

namespace InventoryManagementAPI.Domain.Entities;

public class StockTransaction
{
    public Guid Id { get; private set; }
    public Guid ProductId { get; private set; }
    public TransactionType Type { get; private set; }
    public int Quantity { get; private set; }
    public int BalanceAfter { get; private set; }
    public string Notes { get; private set; } = string.Empty;
    public string PerformedBy { get; private set; } = string.Empty;
    public DateTime CreatedAt { get; private set; }

    public Product Product { get; private set; } = null!;

    private StockTransaction()
    {
    }

    public static StockTransaction Create(
        Guid productId,
        TransactionType type,
        int quantity,
        int balanceAfter,
        string? notes,
        string? performedBy = null,
        DateTime? createdAt = null)
    {
        if (productId == Guid.Empty)
            throw new DomainException("Product ID is required for a stock transaction.");

        if (quantity <= 0)
            throw new DomainException("Transaction quantity must be greater than zero.");

        return new StockTransaction
        {
            Id = Guid.NewGuid(),
            ProductId = productId,
            Type = type,
            Quantity = quantity,
            BalanceAfter = balanceAfter,
            Notes = notes?.Trim() ?? string.Empty,
            PerformedBy = string.IsNullOrWhiteSpace(performedBy) ? "system" : performedBy.Trim(),
            CreatedAt = createdAt ?? DateTime.UtcNow
        };
    }
}
