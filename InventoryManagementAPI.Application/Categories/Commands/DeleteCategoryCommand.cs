using FluentValidation;
using InventoryManagementAPI.Application.Common.Exceptions;
using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Domain.Entities;
using MediatR;

namespace InventoryManagementAPI.Application.Categories.Commands;

public record DeleteCategoryCommand(Guid Id) : IRequest;

public class DeleteCategoryCommandValidator : AbstractValidator<DeleteCategoryCommand>
{
    public DeleteCategoryCommandValidator()
    {
        RuleFor(x => x.Id).NotEmpty();
    }
}

public class DeleteCategoryCommandHandler : IRequestHandler<DeleteCategoryCommand>
{
    private readonly ICategoryRepository _repository;
    private readonly IUnitOfWork _unitOfWork;

    public DeleteCategoryCommandHandler(ICategoryRepository repository, IUnitOfWork unitOfWork)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
    }

    public async Task Handle(DeleteCategoryCommand request, CancellationToken cancellationToken)
    {
        var category = await _repository.GetByIdAsync(request.Id, cancellationToken)
            ?? throw new NotFoundException(nameof(Category), request.Id);

        if (await _repository.HasActiveProductsAsync(request.Id, cancellationToken))
            throw new BadRequestException("Cannot delete a category that still has active products. Reassign or delete those products first.");

        category.MarkDeleted();
        await _unitOfWork.SaveChangesAsync(cancellationToken);
    }
}
