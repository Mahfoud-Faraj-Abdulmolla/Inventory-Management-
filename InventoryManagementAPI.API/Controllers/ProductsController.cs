using InventoryManagementAPI.Application.Common.Models;
using InventoryManagementAPI.Application.Inventory.Commands;
using InventoryManagementAPI.Application.Inventory.DTOs;
using InventoryManagementAPI.Application.Inventory.Queries;
using InventoryManagementAPI.Application.Products.Commands;
using InventoryManagementAPI.Application.Products.DTOs;
using InventoryManagementAPI.Application.Products.Queries;
using InventoryManagementAPI.Domain.Entities;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace InventoryManagementAPI.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class ProductsController : ControllerBase
{
    private readonly ISender _mediator;

    public ProductsController(ISender mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<ProductDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<ProductDto>>> GetProducts([FromQuery] GetProductsQuery query, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(query, cancellationToken);
        return Ok(result);
    }

    [HttpGet("{id:guid}")]
    [ProducesResponseType(typeof(ProductDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<ProductDto>> GetProductById(Guid id, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetProductByIdQuery(id), cancellationToken);
        return Ok(result);
    }

    [HttpPost]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(ProductDto), StatusCodes.Status201Created)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ProductDto>> CreateProduct([FromBody] CreateProductCommand command, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(command, cancellationToken);
        return CreatedAtAction(nameof(GetProductById), new { id = result.Id }, result);
    }

    [HttpPut("{id:guid}")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(ProductDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    [ProducesResponseType(StatusCodes.Status409Conflict)]
    public async Task<ActionResult<ProductDto>> UpdateProduct(Guid id, [FromBody] UpdateProductRequest request, CancellationToken cancellationToken)
    {
        var command = new UpdateProductCommand(
            id,
            request.Name,
            request.Description,
            request.SKU,
            request.Price,
            request.CategoryId,
            request.LowStockThreshold);

        var result = await _mediator.Send(command, cancellationToken);
        return Ok(result);
    }

    [HttpDelete("{id:guid}")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<IActionResult> DeleteProduct(Guid id, CancellationToken cancellationToken)
    {
        await _mediator.Send(new DeleteProductCommand(id), cancellationToken);
        return NoContent();
    }

    [HttpPost("{id:guid}/stock-in")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(StockTransactionDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<StockTransactionDto>> AddStock(Guid id, [FromBody] StockOperationRequest request, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new AddStockCommand(id, request.Quantity, request.Notes ?? string.Empty), cancellationToken);
        return Ok(result);
    }

    [HttpPost("{id:guid}/stock-out")]
    [Authorize(Roles = "Admin")]
    [ProducesResponseType(typeof(StockTransactionDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status400BadRequest)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<StockTransactionDto>> RemoveStock(Guid id, [FromBody] StockOperationRequest request, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new RemoveStockCommand(id, request.Quantity, request.Notes ?? string.Empty), cancellationToken);
        return Ok(result);
    }

    [HttpGet("{id:guid}/transactions")]
    [ProducesResponseType(typeof(IReadOnlyList<StockTransactionDto>), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status404NotFound)]
    public async Task<ActionResult<IReadOnlyList<StockTransactionDto>>> GetTransactions(Guid id, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(new GetProductTransactionsQuery(id), cancellationToken);
        return Ok(result);
    }
}

public record UpdateProductRequest(
    string Name,
    string Description,
    string SKU,
    decimal Price,
    Guid CategoryId,
    int LowStockThreshold = Product.DefaultLowStockThreshold);

public record StockOperationRequest(int Quantity, string? Notes);
