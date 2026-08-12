using AutoMapper;
using FluentValidation;
using InventoryManagementAPI.Application.Common.Exceptions;
using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Application.Inventory.DTOs;
using InventoryManagementAPI.Domain.Entities;
using InventoryManagementAPI.Domain.Enums;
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
    private readonly IMapper _mapper;

    public RemoveStockCommandHandler(
        IProductRepository productRepository,
        IStockTransactionRepository transactionRepository,
        IMapper mapper)
    {
        _productRepository = productRepository;
        _transactionRepository = transactionRepository;
        _mapper = mapper;
    }

    public async Task<StockTransactionDto> Handle(RemoveStockCommand request, CancellationToken cancellationToken)
    {
        var product = await _productRepository.GetByIdAsync(request.ProductId, cancellationToken);
        if (product == null)
            throw new NotFoundException(nameof(Product), request.ProductId);

        if (product.QuantityInStock < request.Quantity)
            throw new BadRequestException($"Cannot remove {request.Quantity} units. Available stock is only {product.QuantityInStock}.");

        product.QuantityInStock -= request.Quantity;
        product.UpdatedAt = DateTime.UtcNow;

        var transaction = new StockTransaction
        {
            Id = Guid.NewGuid(),
            ProductId = product.Id,
            Type = TransactionType.StockOut,
            Quantity = request.Quantity,
            Notes = request.Notes?.Trim() ?? string.Empty,
            CreatedAt = DateTime.UtcNow
        };

        _productRepository.Update(product);
        await _transactionRepository.AddAsync(transaction, cancellationToken);
        await _transactionRepository.SaveChangesAsync(cancellationToken);

        return _mapper.Map<StockTransactionDto>(transaction);
    }
}
