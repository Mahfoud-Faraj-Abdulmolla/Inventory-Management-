namespace InventoryManagementAPI.Application.Authentication.DTOs;

public record LoginRequestDto(string Username, string Password);

public record AuthResponseDto(string Token, string Username, string Role, DateTime ExpiresAt);
