using InventoryManagementAPI.Domain.Entities;

namespace InventoryManagementAPI.Application.Categories.DTOs;

public class CategoryDto
{
    public Guid Id { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public int ProductCount { get; set; }
    public DateTime CreatedAt { get; set; }
    public DateTime UpdatedAt { get; set; }

    public static CategoryDto FromEntity(Category category, int productCount = 0) => new()
    {
        Id = category.Id,
        Name = category.Name,
        Description = category.Description,
        ProductCount = productCount,
        CreatedAt = category.CreatedAt,
        UpdatedAt = category.UpdatedAt
    };
}
