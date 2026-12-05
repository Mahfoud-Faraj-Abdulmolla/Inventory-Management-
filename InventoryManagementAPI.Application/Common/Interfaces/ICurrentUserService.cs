namespace InventoryManagementAPI.Application.Common.Interfaces;

public interface ICurrentUserService
{
    string? Username { get; }
    string? Role { get; }
}
