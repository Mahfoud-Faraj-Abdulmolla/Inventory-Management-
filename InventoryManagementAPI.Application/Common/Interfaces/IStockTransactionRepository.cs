using InventoryManagementAPI.Domain.Entities;
using InventoryManagementAPI.Domain.Enums;

namespace InventoryManagementAPI.Application.Common.Interfaces;

public interface IStockTransactionRepository
{
    Task AddAsync(StockTransaction transaction, CancellationToken cancellationToken = default);
    Task<IReadOnlyList<StockTransaction>> GetByProductIdAsync(Guid productId, CancellationToken cancellationToken = default);
    Task<(IReadOnlyList<StockTransaction> Items, int TotalCount)> GetPagedAsync(
        int pageNumber,
        int pageSize,
        Guid? productId,
        TransactionType? type,
        CancellationToken cancellationToken = default);
}
