using InventoryManagementAPI.Domain.Entities;

namespace InventoryManagementAPI.Application.Products.DTOs;

public class ProductDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string SKU { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int QuantityInStock { get; set; }
    public int LowStockThreshold { get; set; }
    public bool IsLowStock => QuantityInStock > 0 && QuantityInStock <= LowStockThreshold;
    public bool IsOutOfStock => QuantityInStock == 0;
    public Guid CategoryId { get; set; }
    public string CategoryName { get; set; } = string.Empty;
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public static ProductDto FromEntity(Product product) => new()
    {
        Id = product.Id,
        Name = product.Name,
        Description = product.Description,
        SKU = product.SKU,
        Price = product.Price,
        QuantityInStock = product.QuantityInStock,
        LowStockThreshold = product.LowStockThreshold,
        CategoryId = product.CategoryId,
        CategoryName = product.Category?.Name ?? string.Empty,
        CreatedAt = product.CreatedAt,
        UpdatedAt = product.UpdatedAt
    };
}
