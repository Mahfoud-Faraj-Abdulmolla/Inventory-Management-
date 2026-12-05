using FluentValidation;
using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Application.Inventory.DTOs;
using MediatR;

namespace InventoryManagementAPI.Application.Inventory.Commands;

public record RemoveStockCommand(Guid ProductId, int Quantity, string Notes) : IRequest<StockTransactionDto>;

public class RemoveStockCommandValidator : AbstractValidator<RemoveStockCommand>
{
    public RemoveStockCommandValidator()
    {
        RuleFor(x => x.ProductId).NotEmpty();
        RuleFor(x => x.Quantity).GreaterThan(0).WithMessage("Stock quantity must be greater than zero for stock operations.");
        RuleFor(x => x.Notes).MaximumLength(500);
    }
}

public class RemoveStockCommandHandler : IRequestHandler<RemoveStockCommand, StockTransactionDto>
{
    private readonly IProductRepository _productRepository;
    private readonly IStockTransactionRepository _transactionRepository;
    private readonly ICurrentUserService _currentUserService;
    private readonly IUnitOfWork _unitOfWork;

    public RemoveStockCommandHandler(
        IProductRepository productRepository,
        IStockTransactionRepository transactionRepository,
        ICurrentUserService currentUserService,
        IUnitOfWork unitOfWork)
    {
        _productRepository = productRepository;
        _transactionRepository = transactionRepository;
        _currentUserService = currentUserService;
        _unitOfWork = unitOfWork;
    }

    public Task<StockTransactionDto> Handle(RemoveStockCommand request, CancellationToken cancellationToken) =>
        StockMovementExecutor.ExecuteAsync(
            request.ProductId,
            product => product.RemoveStock(request.Quantity, request.Notes, _currentUserService.Username),
            _productRepository,
            _transactionRepository,
            _unitOfWork,
            cancellationToken);
}
