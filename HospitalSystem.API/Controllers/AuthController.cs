using HospitalSystem.Application.Common;
using HospitalSystem.Application.DTOs.Auth;
using HospitalSystem.Application.Interfaces;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace HospitalSystem.API.Controllers;

[Route("api/auth")]
public class AuthController : ApiControllerBase
{
    private readonly IAuthService _authService;

    public AuthController(IAuthService authService) => _authService = authService;

    [HttpPost("login")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<LoginResponse>>> Login(
        [FromBody] LoginRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _authService.LoginAsync(request, cancellationToken);
        return OkResponse(result, "Login successful.");
    }
    [HttpPost("change-password")]
    [AllowAnonymous]
    public async Task<ActionResult<ApiResponse<string>>> ChangePassword(
        [FromBody] ChangePasswordRequest request,
        CancellationToken cancellationToken)
    {
        await _authService.ChangePasswordAsync(request, cancellationToken);
        return OkResponse("Password changed successfully. You can now login.", "Success");
    }
    [HttpPost("reset-password/{userId}")]
    [Authorize(Roles = "Admin")] 
    public async Task<ActionResult<ApiResponse<ResetPasswordResponse>>> ResetPassword(
        Guid userId,
        CancellationToken cancellationToken)
    {
        var result = await _authService.ResetPasswordAsync(userId, cancellationToken);
        return OkResponse(result, "Password has been reset to a temporary one.");
    }

    [HttpPost("register")]
    [Authorize(Roles = "Admin")]
    public async Task<ActionResult<ApiResponse<LoginResponse>>> Register(
        [FromBody] RegisterRequest request,
        CancellationToken cancellationToken)
    {
        var result = await _authService.RegisterAsync(request, cancellationToken);
        return OkResponse(result, "User registered successfully.");
    }

    [HttpGet("me")]
    [Authorize]
    public async Task<ActionResult<ApiResponse<CurrentUserResponse>>> Me(CancellationToken cancellationToken)
    {
        var result = await _authService.GetCurrentUserAsync(GetUserId(), cancellationToken);
        return OkResponse(result);
    }
}
