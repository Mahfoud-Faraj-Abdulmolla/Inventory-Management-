using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Domain.Entities;
using InventoryManagementAPI.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagementAPI.Infrastructure.Repositories;

public class ProductRepository : IProductRepository
{
    private readonly ApplicationDbContext _context;

    public ProductRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public Task<Product?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        _context.Products
            .Include(p => p.Category)
            .FirstOrDefaultAsync(p => p.Id == id, cancellationToken);

    public async Task<(IReadOnlyList<Product> Items, int TotalCount)> GetPagedAsync(
        int pageNumber,
        int pageSize,
        string? searchName,
        string? searchSku,
        Guid? categoryId,
        string? stockStatus = null,
        string? sortBy = null,
        CancellationToken cancellationToken = default)
    {
        var isNpgsql = _context.Database.IsNpgsql();

        var query = _context.Products
            .Include(p => p.Category)
            .AsNoTracking()
            .AsQueryable();

        if (!string.IsNullOrWhiteSpace(searchName))
        {
            var term = searchName.Trim();
            query = isNpgsql
                ? query.Where(p => EF.Functions.ILike(p.Name, $"%{term}%"))
                : query.Where(p => p.Name.ToLower().Contains(term.ToLower()));
        }

        if (!string.IsNullOrWhiteSpace(searchSku))
        {
            var skuTerm = searchSku.Trim();
            query = isNpgsql
                ? query.Where(p => EF.Functions.ILike(p.SKU, $"%{skuTerm}%"))
                : query.Where(p => p.SKU.ToLower().Contains(skuTerm.ToLower()));
        }

        if (categoryId.HasValue)
        {
            query = query.Where(p => p.CategoryId == categoryId.Value);
        }

        query = stockStatus?.Trim().ToLowerInvariant() switch
        {
            "out" => query.Where(p => p.QuantityInStock == 0),
            "low" => query.Where(p => p.QuantityInStock > 0 && p.QuantityInStock <= p.LowStockThreshold),
            "in" => query.Where(p => p.QuantityInStock > p.LowStockThreshold),
            _ => query
        };

        query = sortBy?.Trim().ToLowerInvariant() switch
        {
            "name" => query.OrderBy(p => p.Name),
            "price_asc" => query.OrderBy(p => p.Price),
            "price_desc" => query.OrderByDescending(p => p.Price),
            "stock_asc" => query.OrderBy(p => p.QuantityInStock).ThenBy(p => p.Name),
            "stock_desc" => query.OrderByDescending(p => p.QuantityInStock),
            _ => query.OrderByDescending(p => p.CreatedAt)
        };

        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }

    public Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default) =>
        _context.Products.AnyAsync(p => p.Id == id, cancellationToken);

    public Task<bool> ExistsSkuAsync(string sku, Guid? excludeProductId = null, CancellationToken cancellationToken = default)
    {
        var normalizedSku = Product.NormalizeSku(sku);
        return _context.Products.AnyAsync(
            p => p.SKU == normalizedSku && (!excludeProductId.HasValue || p.Id != excludeProductId.Value),
            cancellationToken);
    }

    public async Task AddAsync(Product product, CancellationToken cancellationToken = default) =>
        await _context.Products.AddAsync(product, cancellationToken);
}
