using GymManagementSystem.DTOs;
using GymManagementSystem.Helpers;
using GymManagementSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;
using System.Text.Json;

namespace GymManagementSystem.Controllers
{

    [ApiController]
    [Route("api/[controller]")]
    public class AuthController : ControllerBase
    {
        private readonly IAuthService _authService;
        public AuthController(IAuthService authService)
        {
            _authService = authService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Signup(RegisterRequestDto registerRequestDto)
        {
            try
            {
                var result = await _authService.Register(registerRequestDto);

                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }


        [HttpPost("login")]
        public async Task<IActionResult> Signin(LoginRequestDto loginRequestDto)
        {
            try
            {
                var result = await _authService.Login(loginRequestDto);

                Debug.WriteLine(JsonSerializer.Serialize(
                    result,
                    new JsonSerializerOptions { WriteIndented = true }
                )); 
                JwtHelper.SetTokenCookies(Response, result.Token);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPost("logout")]
        [Authorize]
        public IActionResult Signout()
        {
            JwtHelper.RemoveTokenCookies(Response);
            return Ok(new { message = "Logged out successfully" });
        }

    }
}
