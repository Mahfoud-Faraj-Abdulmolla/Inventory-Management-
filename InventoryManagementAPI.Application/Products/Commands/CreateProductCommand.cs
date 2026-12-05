using FluentValidation;
using InventoryManagementAPI.Application.Common.Exceptions;
using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Application.Products.DTOs;
using InventoryManagementAPI.Domain.Entities;
using InventoryManagementAPI.Domain.Enums;
using MediatR;

namespace InventoryManagementAPI.Application.Products.Commands;

public record CreateProductCommand(
    string Name,
    string Description,
    string SKU,
    decimal Price,
    int QuantityInStock,
    Guid CategoryId,
    int LowStockThreshold = Product.DefaultLowStockThreshold
) : IRequest<ProductDto>;

public class CreateProductCommandValidator : AbstractValidator<CreateProductCommand>
{
    public CreateProductCommandValidator()
    {
        RuleFor(x => x.Name).NotEmpty().MaximumLength(150);
        RuleFor(x => x.Description).MaximumLength(1000);
        RuleFor(x => x.SKU).NotEmpty().MaximumLength(50);
        RuleFor(x => x.Price).GreaterThanOrEqualTo(0).WithMessage("Product price cannot be negative.");
        RuleFor(x => x.QuantityInStock).GreaterThanOrEqualTo(0).WithMessage("Product quantity cannot be negative.");
        RuleFor(x => x.LowStockThreshold).GreaterThanOrEqualTo(0).WithMessage("Low stock threshold cannot be negative.");
        RuleFor(x => x.CategoryId).NotEmpty();
    }
}

public class CreateProductCommandHandler : IRequestHandler<CreateProductCommand, ProductDto>
{
    private readonly IProductRepository _productRepository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly IStockTransactionRepository _transactionRepository;
    private readonly ICurrentUserService _currentUserService;
    private readonly IUnitOfWork _unitOfWork;

    public CreateProductCommandHandler(
        IProductRepository productRepository,
        ICategoryRepository categoryRepository,
        IStockTransactionRepository transactionRepository,
        ICurrentUserService currentUserService,
        IUnitOfWork unitOfWork)
    {
        _productRepository = productRepository;
        _categoryRepository = categoryRepository;
        _transactionRepository = transactionRepository;
        _currentUserService = currentUserService;
        _unitOfWork = unitOfWork;
    }

    public async Task<ProductDto> Handle(CreateProductCommand request, CancellationToken cancellationToken)
    {
        if (!await _categoryRepository.ExistsAsync(request.CategoryId, cancellationToken))
            throw new BadRequestException($"Category with ID '{request.CategoryId}' does not exist.");

        if (await _productRepository.ExistsSkuAsync(request.SKU, cancellationToken: cancellationToken))
            throw new ConflictException($"Product with SKU '{Product.NormalizeSku(request.SKU)}' already exists.");

        var product = Product.Create(
            request.Name,
            request.Description,
            request.SKU,
            request.Price,
            request.QuantityInStock,
            request.CategoryId,
            request.LowStockThreshold);

        await _productRepository.AddAsync(product, cancellationToken);

        if (request.QuantityInStock > 0)
        {
            var initialTx = StockTransaction.Create(
                product.Id,
                TransactionType.StockIn,
                request.QuantityInStock,
                product.QuantityInStock,
                "Initial opening stock",
                _currentUserService.Username);

            await _transactionRepository.AddAsync(initialTx, cancellationToken);
        }

        await _unitOfWork.SaveChangesAsync(cancellationToken);

        var createdProduct = await _productRepository.GetByIdAsync(product.Id, cancellationToken);
        return ProductDto.FromEntity(createdProduct ?? product);
    }
}
