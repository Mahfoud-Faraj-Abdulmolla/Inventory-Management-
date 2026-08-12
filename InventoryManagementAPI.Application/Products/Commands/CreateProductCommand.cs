using AutoMapper;
using FluentValidation;
using InventoryManagementAPI.Application.Common.Exceptions;
using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Application.Products.DTOs;
using InventoryManagementAPI.Domain.Entities;
using MediatR;

namespace InventoryManagementAPI.Application.Products.Commands;

public record CreateProductCommand(
    string Name,
    string Description,
    string SKU,
    decimal Price,
    int QuantityInStock,
    Guid CategoryId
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
        RuleFor(x => x.CategoryId).NotEmpty();
    }
}

public class CreateProductCommandHandler : IRequestHandler<CreateProductCommand, ProductDto>
{
    private readonly IProductRepository _productRepository;
    private readonly ICategoryRepository _categoryRepository;
    private readonly IMapper _mapper;

    public CreateProductCommandHandler(
        IProductRepository productRepository,
        ICategoryRepository categoryRepository,
        IMapper mapper)
    {
        _productRepository = productRepository;
        _categoryRepository = categoryRepository;
        _mapper = mapper;
    }

    public async Task<ProductDto> Handle(CreateProductCommand request, CancellationToken cancellationToken)
    {
        var categoryExists = await _categoryRepository.ExistsAsync(request.CategoryId, cancellationToken);
        if (!categoryExists)
            throw new BadRequestException($"Category with ID '{request.CategoryId}' does not exist.");

        var skuExists = await _productRepository.ExistsSkuAsync(request.SKU, cancellationToken: cancellationToken);
        if (skuExists)
            throw new BadRequestException($"Product with SKU '{request.SKU}' already exists.");

        var product = new Product
        {
            Id = Guid.NewGuid(),
            Name = request.Name.Trim(),
            Description = request.Description.Trim(),
            SKU = request.SKU.Trim().ToUpperInvariant(),
            Price = request.Price,
            QuantityInStock = request.QuantityInStock,
            CategoryId = request.CategoryId,
            IsDeleted = false,
            CreatedAt = DateTime.UtcNow,
            UpdatedAt = DateTime.UtcNow
        };

        await _productRepository.AddAsync(product, cancellationToken);
        await _productRepository.SaveChangesAsync(cancellationToken);

        var createdProduct = await _productRepository.GetByIdAsync(product.Id, cancellationToken);
        return _mapper.Map<ProductDto>(createdProduct ?? product);
    }
}
