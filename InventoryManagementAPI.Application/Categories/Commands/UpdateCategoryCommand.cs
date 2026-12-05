using FluentValidation;
using InventoryManagementAPI.Application.Categories.DTOs;
using InventoryManagementAPI.Application.Common.Exceptions;
using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Domain.Entities;
using MediatR;

namespace InventoryManagementAPI.Application.Categories.Commands;

public record UpdateCategoryCommand(Guid Id, string Name, string Description) : IRequest<CategoryDto>;

public class UpdateCategoryCommandValidator : AbstractValidator<UpdateCategoryCommand>
{
    public UpdateCategoryCommandValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
        RuleFor(x => x.Name).NotEmpty().MaximumLength(100);
        RuleFor(x => x.Description).MaximumLength(500);
    }
}

public class UpdateCategoryCommandHandler : IRequestHandler<UpdateCategoryCommand, CategoryDto>
{
    private readonly ICategoryRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    public UpdateCategoryCommandHandler(ICategoryRepository repository, IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task<CategoryDto> Handle(UpdateCategoryCommand request, CancellationToken cancellationToken)
    {
        var category = await _repository.GetByIdAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Category), request.Id);

        if (await _repository.ExistsByNameAsync(request.Name, excludeCategoryId: request.Id, cancellationToken: cancellationToken))
            throw new ConflictException($"Category '{request.Name.Trim()}' already exists.");

        category.Update(request.Name, request.Description);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var productCount = await _repository.GetProductCountAsync(category.Id, cancellationToken);
        return CategoryDto.FromEntity(category, productCount);
    }
}
