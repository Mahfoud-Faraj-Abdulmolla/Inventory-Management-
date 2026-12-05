using InventoryManagementAPI.Application.Products.DTOs;

namespace InventoryManagementAPI.Application.Inventory.DTOs;

public class DashboardSummaryDto
{
    public int TotalProducts { get; set; }
    public int TotalCategories { get; set; }
    public int TotalUnitsInStock { get; set; }
    public decimal TotalInventoryValue { get; set; }
    public int LowStockCount { get; set; }
    public int OutOfStockCount { get; set; }
    public IReadOnlyList<ProductDto> LowStockProducts { get; set; } = Array.Empty<ProductDto>();
    public IReadOnlyList<CategoryBreakdownDto> CategoryBreakdown { get; set; } = Array.Empty<CategoryBreakdownDto>();
    public IReadOnlyList<StockTransactionDto> RecentTransactions { get; set; } = Array.Empty<StockTransactionDto>();
}

public class CategoryBreakdownDto
{
    public Guid CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public int ProductCount { get; set; }
    public int TotalUnits { get; set; }
    public decimal InventoryValue { get; set; }
}
