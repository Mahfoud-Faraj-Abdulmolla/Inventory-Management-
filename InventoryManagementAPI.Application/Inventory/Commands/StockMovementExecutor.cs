using InventoryManagementAPI.Application.Common.Exceptions;
using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Application.Inventory.DTOs;
using InventoryManagementAPI.Domain.Entities;

namespace InventoryManagementAPI.Application.Inventory.Commands;

internal static class StockMovementExecutor
{
    public static async Task<StockTransactionDto> ExecuteAsync(
        Guid productId,
        Func<Product, StockTransaction> domainOperation,
        IProductRepository productRepository,
        IStockTransactionRepository transactionRepository,
        IUnitOfWork unitOfWork,
        CancellationToken cancellationToken)
    {
        var product = await productRepository.GetByIdAsync(productId, cancellationToken)
            ?? throw new NotFoundException(nameof(Product), productId);

        var transaction = domainOperation(product);

        await transactionRepository.AddAsync(transaction, cancellationToken);
        await unitOfWork.SaveChangesAsync(cancellationToken);

        return StockTransactionDto.FromEntity(transaction);
    }
}
