using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Application.Common.Models;
using InventoryManagementAPI.Application.Products.DTOs;
using MediatR;

namespace InventoryManagementAPI.Application.Products.Queries;

public class GetProductsQuery : PagingParams, IRequest<PagedResult<ProductDto>>
{
    public string? SearchName { get; set; }
    public string? SearchSku { get; set; }
    public Guid? CategoryId { get; set; }
    public string? StockStatus { get; set; }
    public string? SortBy { get; set; }
}

public class GetProductsQueryHandler : IRequestHandler<GetProductsQuery, PagedResult<ProductDto>>
{
    private readonly IProductRepository _repository;

    public GetProductsQueryHandler(IProductRepository repository)
    {
        _repository = repository;
    }

    public async Task<PagedResult<ProductDto>> Handle(GetProductsQuery request, CancellationToken cancellationToken)
    {
        var (items, totalCount) = await _repository.GetPagedAsync(
            request.PageNumber,
            request.PageSize,
            request.SearchName,
            request.SearchSku,
            request.CategoryId,
            request.StockStatus,
            request.SortBy,
            cancellationToken);

        var dtos = items.Select(ProductDto.FromEntity);
        return new PagedResult<ProductDto>(dtos, totalCount, request.PageNumber, request.PageSize);
    }
}
