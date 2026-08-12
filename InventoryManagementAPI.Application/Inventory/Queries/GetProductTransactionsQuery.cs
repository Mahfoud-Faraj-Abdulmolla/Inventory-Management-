using AutoMapper;
using InventoryManagementAPI.Application.Common.Exceptions;
using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Application.Inventory.DTOs;
using InventoryManagementAPI.Domain.Entities;
using MediatR;

namespace InventoryManagementAPI.Application.Inventory.Queries;

public record GetProductTransactionsQuery(Guid ProductId) : IRequest<IEnumerable<StockTransactionDto>>;

public class GetProductTransactionsQueryHandler : IRequestHandler<GetProductTransactionsQuery, IEnumerable<StockTransactionDto>>
{
    private readonly IProductRepository _productRepository;
    private readonly IStockTransactionRepository _transactionRepository;
    private readonly IMapper _mapper;

    public GetProductTransactionsQueryHandler(
        IProductRepository productRepository,
        IStockTransactionRepository transactionRepository,
        IMapper mapper)
    {
        _productRepository = productRepository;
        _transactionRepository = transactionRepository;
        _mapper = mapper;
    }

    public async Task<IEnumerable<StockTransactionDto>> Handle(GetProductTransactionsQuery request, CancellationToken cancellationToken)
    {
        var productExists = await _productRepository.GetByIdAsync(request.ProductId, cancellationToken);
        if (productExists == null)
            throw new NotFoundException(nameof(Product), request.ProductId);

        var transactions = await _transactionRepository.GetByProductIdAsync(request.ProductId, cancellationToken);
        return _mapper.Map<IEnumerable<StockTransactionDto>>(transactions);
    }
}
