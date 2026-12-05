using InventoryManagementAPI.Application.Categories.DTOs;
using InventoryManagementAPI.Application.Common.Interfaces;
using MediatR;

namespace InventoryManagementAPI.Application.Categories.Queries;

public record GetCategoriesQuery : IRequest<IReadOnlyList<CategoryDto>>;

public class GetCategoriesQueryHandler : IRequestHandler<GetCategoriesQuery, IReadOnlyList<CategoryDto>>
{
    private readonly ICategoryRepository _repository;

    public GetCategoriesQueryHandler(ICategoryRepository repository)
    {
        _repository = repository;
    }

    public async Task<IReadOnlyList<CategoryDto>> Handle(GetCategoriesQuery request, CancellationToken cancellationToken)
    {
        var categories = await _repository.GetAllWithProductCountsAsync(cancellationToken);
        return categories
            .Select(item => CategoryDto.FromEntity(item.Category, item.ProductCount))
            .ToList();
    }
}
