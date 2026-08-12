using InventoryManagementAPI.Domain.Entities;

namespace InventoryManagementAPI.Application.Common.Interfaces;

public interface IStockTransactionRepository
{
    Task AddAsync(StockTransaction transaction, CancellationToken cancellationToken = default);
    Task<IEnumerable<StockTransaction>> GetByProductIdAsync(Guid productId, CancellationToken cancellationToken = default);
    Task SaveChangesAsync(CancellationToken cancellationToken = default);
}
