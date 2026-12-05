using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Domain.Entities;
using InventoryManagementAPI.Domain.Enums;
using InventoryManagementAPI.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagementAPI.Infrastructure.Repositories;

public class StockTransactionRepository : IStockTransactionRepository
{
    private readonly ApplicationDbContext _context;

    public StockTransactionRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public async Task AddAsync(StockTransaction transaction, CancellationToken cancellationToken = default) =>
        await _context.StockTransactions.AddAsync(transaction, cancellationToken);

    public async Task<IReadOnlyList<StockTransaction>> GetByProductIdAsync(Guid productId, CancellationToken cancellationToken = default) =>
        await _context.StockTransactions
            .AsNoTracking()
            .Include(t => t.Product)
            .Where(t => t.ProductId == productId)
            .OrderByDescending(t => t.CreatedAt)
            .ToListAsync(cancellationToken);

    public async Task<(IReadOnlyList<StockTransaction> Items, int TotalCount)> GetPagedAsync(
        int pageNumber,
        int pageSize,
        Guid? productId,
        TransactionType? type,
        CancellationToken cancellationToken = default)
    {
        var query = _context.StockTransactions
            .AsNoTracking()
            .Include(t => t.Product)
            .Where(t => !t.Product.IsDeleted)
            .AsQueryable();

        if (productId.HasValue)
            query = query.Where(t => t.ProductId == productId.Value);

        if (type.HasValue)
            query = query.Where(t => t.Type == type.Value);

        var totalCount = await query.CountAsync(cancellationToken);

        var items = await query
            .OrderByDescending(t => t.CreatedAt)
            .Skip((pageNumber - 1) * pageSize)
            .Take(pageSize)
            .ToListAsync(cancellationToken);

        return (items, totalCount);
    }
}
