using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Application.Common.Models;
using InventoryManagementAPI.Application.Inventory.DTOs;
using InventoryManagementAPI.Domain.Enums;
using MediatR;

namespace InventoryManagementAPI.Application.Inventory.Queries;

public class GetTransactionsQuery : PagingParams, IRequest<PagedResult<StockTransactionDto>>
{
    public Guid? ProductId { get; set; }
    public TransactionType? Type { get; set; }
}

public class GetTransactionsQueryHandler : IRequestHandler<GetTransactionsQuery, PagedResult<StockTransactionDto>>
{
    private readonly IStockTransactionRepository _repository;

    public GetTransactionsQueryHandler(IStockTransactionRepository repository)
    {
        _repository = repository;
    }

    public async Task<PagedResult<StockTransactionDto>> Handle(GetTransactionsQuery request, CancellationToken cancellationToken)
    {
        var (items, totalCount) = await _repository.GetPagedAsync(
            request.PageNumber,
            request.PageSize,
            request.ProductId,
            request.Type,
            cancellationToken);

        var dtos = items.Select(StockTransactionDto.FromEntity);
        return new PagedResult<StockTransactionDto>(dtos, totalCount, request.PageNumber, request.PageSize);
    }
}
