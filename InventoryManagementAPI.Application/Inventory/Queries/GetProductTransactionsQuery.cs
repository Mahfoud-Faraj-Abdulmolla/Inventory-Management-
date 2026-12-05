using InventoryManagementAPI.Application.Common.Exceptions;
using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Application.Inventory.DTOs;
using InventoryManagementAPI.Domain.Entities;
using MediatR;

namespace InventoryManagementAPI.Application.Inventory.Queries;

public record GetProductTransactionsQuery(Guid ProductId) : IRequest<IReadOnlyList<StockTransactionDto>>;

public class GetProductTransactionsQueryHandler : IRequestHandler<GetProductTransactionsQuery, IReadOnlyList<StockTransactionDto>>
{
    private readonly IProductRepository _productRepository;
    private readonly IStockTransactionRepository _transactionRepository;

    public GetProductTransactionsQueryHandler(
        IProductRepository productRepository,
        IStockTransactionRepository transactionRepository)
    {
        _productRepository = productRepository;
        _transactionRepository = transactionRepository;
    }

    public async Task<IReadOnlyList<StockTransactionDto>> Handle(GetProductTransactionsQuery request, CancellationToken cancellationToken)
    {
        if (!await _productRepository.ExistsAsync(request.ProductId, cancellationToken))
            throw new NotFoundException(nameof(Product), request.ProductId);

        var transactions = await _transactionRepository.GetByProductIdAsync(request.ProductId, cancellationToken);
        return transactions.Select(StockTransactionDto.FromEntity).ToList();
    }
}
