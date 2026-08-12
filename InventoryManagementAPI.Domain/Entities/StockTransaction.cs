using InventoryManagementAPI.Domain.Enums;

namespace InventoryManagementAPI.Domain.Entities;

public class StockTransaction
{
    public Guid Id { get; set; }
    public Guid ProductId { get; set; }
    public TransactionType Type { get; set; }
    public int Quantity { get; set; }
    public string Notes { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }

    public Product Product { get; set; } = null!;
}
