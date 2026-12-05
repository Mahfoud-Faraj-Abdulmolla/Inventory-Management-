using InventoryManagementAPI.Application.Inventory.DTOs;

namespace InventoryManagementAPI.Application.Common.Interfaces;

public interface IInventoryReadService
{
    Task<DashboardSummaryDto> GetDashboardSummaryAsync(CancellationToken cancellationToken = default);
}
