using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Application.Inventory.DTOs;
using MediatR;

namespace InventoryManagementAPI.Application.Inventory.Queries;

public record GetDashboardSummaryQuery : IRequest<DashboardSummaryDto>;

public class GetDashboardSummaryQueryHandler : IRequestHandler<GetDashboardSummaryQuery, DashboardSummaryDto>
{
    private readonly IInventoryReadService _inventoryReadService;

    public GetDashboardSummaryQueryHandler(IInventoryReadService inventoryReadService)
    {
        _inventoryReadService = inventoryReadService;
    }

    public Task<DashboardSummaryDto> Handle(GetDashboardSummaryQuery request, CancellationToken cancellationToken) =>
        _inventoryReadService.GetDashboardSummaryAsync(cancellationToken);
}
