using InventoryManagementAPI.Domain.Entities;
using InventoryManagementAPI.Domain.Enums;

namespace InventoryManagementAPI.Application.Inventory.DTOs;

public class StockTransactionDto
{
    public Guid Id { get; set; }
    public Guid ProductId { get; set; }
    public string ProductName { get; set; } = string.Empty;
    public string ProductSku { get; set; } = string.Empty;
    public TransactionType Type { get; set; }
    public string TypeName => Type.ToString();
    public int Quantity { get; set; }
    public int BalanceAfter { get; set; }
    public string Notes { get; set; } = string.Empty;
    public string PerformedBy { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }

    public static StockTransactionDto FromEntity(StockTransaction transaction) => new()
    {
        Id = transaction.Id,
        ProductId = transaction.ProductId,
        ProductName = transaction.Product?.Name ?? string.Empty,
        ProductSku = transaction.Product?.SKU ?? string.Empty,
        Type = transaction.Type,
        Quantity = transaction.Quantity,
        BalanceAfter = transaction.BalanceAfter,
        Notes = transaction.Notes,
        PerformedBy = transaction.PerformedBy,
        CreatedAt = transaction.CreatedAt
    };
}
