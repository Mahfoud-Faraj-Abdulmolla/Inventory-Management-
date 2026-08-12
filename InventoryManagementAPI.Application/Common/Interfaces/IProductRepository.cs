using InventoryManagementAPI.Domain.Entities;

namespace InventoryManagementAPI.Application.Common.Interfaces;

public interface IProductRepository
{
    Task<Product?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);
    Task<(IEnumerable<Product> Items, int TotalCount)> GetPagedAsync(
        int pageNumber, 
        int pageSize, 
        string? searchName, 
        string? searchSku, 
        Guid? categoryId, 
        CancellationToken cancellationToken = default);
    Task<bool> ExistsSkuAsync(string sku, Guid? excludeProductId = null, CancellationToken cancellationToken = default);
    Task AddAsync(Product product, CancellationToken cancellationToken = default);
    void Update(Product product);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
