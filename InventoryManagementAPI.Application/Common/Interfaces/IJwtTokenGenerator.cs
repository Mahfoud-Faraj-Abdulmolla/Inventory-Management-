using InventoryManagementAPI.Application.Authentication.DTOs;

namespace InventoryManagementAPI.Application.Common.Interfaces;

public interface IJwtTokenGenerator
{
    AuthResponseDto GenerateToken(string username, string role);
}
