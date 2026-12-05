namespace InventoryManagementAPI.Application.Authentication.DTOs;

public record LoginRequestDto(string Username, string Password);

public record RegisterRequestDto(string Username, string Password, string FullName);

public record AuthResponseDto(
    string Token,
    string Username,
    string FullName,
    string Role,
    DateTime ExpiresAt);

public record CurrentUserDto(string Username, string Role);
