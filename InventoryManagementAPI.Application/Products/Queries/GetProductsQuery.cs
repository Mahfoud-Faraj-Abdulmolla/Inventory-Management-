using AutoMapper;
using InventoryManagementAPI.Application.Common.Models;
using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Application.Products.DTOs;
using MediatR;

namespace InventoryManagementAPI.Application.Products.Queries;

public class GetProductsQuery : PagingParams, IRequest<PagedResult<ProductDto>>
{
    public string? SearchName { get; set; }
    public string? SearchSku { get; set; }
    public Guid? CategoryId { get; set; }
}

public class GetProductsQueryHandler : IRequestHandler<GetProductsQuery, PagedResult<ProductDto>>
{
    private readonly IProductRepository _repository;
    private readonly IMapper _mapper;

    public GetProductsQueryHandler(IProductRepository repository, IMapper mapper)
    {
        _repository = repository;
        _mapper = mapper;
    }

    public async Task<PagedResult<ProductDto>> Handle(GetProductsQuery request, CancellationToken cancellationToken)
    {
        var (items, totalCount) = await _repository.GetPagedAsync(
            request.PageNumber,
            request.PageSize,
            request.SearchName,
            request.SearchSku,
            request.CategoryId,
            cancellationToken);

        var dtos = _mapper.Map<IEnumerable<ProductDto>>(items);
        return new PagedResult<ProductDto>(dtos, totalCount, request.PageNumber, request.PageSize);
    }
}
