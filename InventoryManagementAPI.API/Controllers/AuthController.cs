using InventoryManagementAPI.Application.Authentication.DTOs;
using InventoryManagementAPI.Application.Common.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace InventoryManagementAPI.API.Controllers;

[ApiController]
[Route("api/[controller]")]
public class AuthController : ControllerBase
{
    private readonly IJwtTokenGenerator _jwtTokenGenerator;

    public AuthController(IJwtTokenGenerator jwtTokenGenerator)
    {
        _jwtTokenGenerator = jwtTokenGenerator;
    }

    [HttpPost("login")]
    [AllowAnonymous]
    [ProducesResponseType(typeof(AuthResponseDto), StatusCodes.Status200OK)]
    [ProducesResponseType(StatusCodes.Status401Unauthorized)]
    public IActionResult Login([FromBody] LoginRequestDto request)
    {
        // Simple demo user credentials for testing role-based security
        if (request.Username == "admin" && request.Password == "Admin123!")
        {
            var response = _jwtTokenGenerator.GenerateToken(request.Username, "Admin");
            return Ok(response);
        }

        if (request.Username == "user" && request.Password == "User123!")
        {
            var response = _jwtTokenGenerator.GenerateToken(request.Username, "User");
            return Ok(response);
        }

        return Unauthorized(new { Message = "Invalid username or password. Demo credentials: admin/Admin123! or user/User123!" });
    }
}
