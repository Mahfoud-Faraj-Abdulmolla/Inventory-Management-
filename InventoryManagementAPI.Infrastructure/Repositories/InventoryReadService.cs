using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Application.Inventory.DTOs;
using InventoryManagementAPI.Application.Products.DTOs;
using InventoryManagementAPI.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagementAPI.Infrastructure.Repositories;

public class InventoryReadService : IInventoryReadService
{
    private readonly ApplicationDbContext _context;

    public InventoryReadService(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task<DashboardSummaryDto> GetDashboardSummaryAsync(CancellationToken cancellationToken = default)
    {
        var products = _context.Products.AsNoTracking();
        var categories = _context.Categories.AsNoTracking();

        var totalProducts = await products.CountAsync(cancellationToken);
        var totalCategories = await categories.CountAsync(cancellationToken);
        var totalUnits = await products.SumAsync(p => (int?)p.QuantityInStock, cancellationToken) ?? 0;
        var totalValue = await products.SumAsync(p => (decimal?)(p.Price * p.QuantityInStock), cancellationToken) ?? 0m;
        var lowStockCount = await products.CountAsync(p => p.QuantityInStock > 0 && p.QuantityInStock <= p.LowStockThreshold, cancellationToken);
        var outOfStockCount = await products.CountAsync(p => p.QuantityInStock == 0, cancellationToken);

        var lowStockEntities = await products
            .Include(p => p.Category)
            .Where(p => p.QuantityInStock <= p.LowStockThreshold)
            .OrderBy(p => p.QuantityInStock)
            .ThenBy(p => p.Name)
            .Take(8)
            .ToListAsync(cancellationToken);

        var categoryBreakdown = await categories
            .Select(c => new CategoryBreakdownDto
            {
                CategoryId = c.Id,
                CategoryName = c.Name,
                ProductCount = c.Products.Count(p => !p.IsDeleted),
                TotalUnits = c.Products.Where(p => !p.IsDeleted).Sum(p => (int?)p.QuantityInStock) ?? 0,
                InventoryValue = c.Products.Where(p => !p.IsDeleted).Sum(p => (decimal?)(p.Price * p.QuantityInStock)) ?? 0m
            })
            .OrderByDescending(c => c.InventoryValue)
            .ToListAsync(cancellationToken);

        var recentTransactions = await _context.StockTransactions
            .AsNoTracking()
            .Include(t => t.Product)
            .Where(t => !t.Product.IsDeleted)
            .OrderByDescending(t => t.CreatedAt)
            .Take(8)
            .ToListAsync(cancellationToken);

        return new DashboardSummaryDto
        {
            TotalProducts = totalProducts,
            TotalCategories = totalCategories,
            TotalUnitsInStock = totalUnits,
            TotalInventoryValue = totalValue,
            LowStockCount = lowStockCount,
            OutOfStockCount = outOfStockCount,
            LowStockProducts = lowStockEntities.Select(ProductDto.FromEntity).ToList(),
            CategoryBreakdown = categoryBreakdown,
            RecentTransactions = recentTransactions.Select(StockTransactionDto.FromEntity).ToList()
        };
    }
}
