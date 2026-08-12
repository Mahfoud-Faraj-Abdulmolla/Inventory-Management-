using InventoryManagementAPI.Domain.Enums;

namespace InventoryManagementAPI.Application.Inventory.DTOs;

public class StockTransactionDto
{
    public Guid Id { get; set; }
    public Guid ProductId { get; set; }
    public TransactionType Type { get; set; }
    public string TypeName => Type.ToString();
    public int Quantity { get; set; }
    public string Notes { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
}
