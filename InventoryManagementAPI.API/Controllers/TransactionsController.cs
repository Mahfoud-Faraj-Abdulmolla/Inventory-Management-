using InventoryManagementAPI.Application.Common.Models;
using InventoryManagementAPI.Application.Inventory.DTOs;
using InventoryManagementAPI.Application.Inventory.Queries;
using MediatR;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace InventoryManagementAPI.API.Controllers;

[ApiController]
[Route("api/[controller]")]
[Authorize]
public class TransactionsController : ControllerBase
{
    private readonly ISender _mediator;

    public TransactionsController(ISender mediator)
    {
        _mediator = mediator;
    }

    [HttpGet]
    [ProducesResponseType(typeof(PagedResult<StockTransactionDto>), StatusCodes.Status200OK)]
    public async Task<ActionResult<PagedResult<StockTransactionDto>>> GetTransactions([FromQuery] GetTransactionsQuery query, CancellationToken cancellationToken)
    {
        var result = await _mediator.Send(query, cancellationToken);
        return Ok(result);
    }
}
