using GymManagementSystem.Helpers;
using GymManagementSystem.Shared;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;

namespace GymManagementSystem.Controllers
{
    [ApiController]
    [Route("api/test")]
    public class TokenTesterController : ControllerBase
    {
        [HttpGet]
        [Authorize]
        public IActionResult TestToken() // Remove async since you're not using await
        {
            try
            {
                // Debug: Check cookie and authentication
                var hasCookie = Request.Cookies.ContainsKey("GymManagementSystemJwt");
                var isAuthenticated = User?.Identity?.IsAuthenticated ?? false;

                Debug.WriteLine($"=== DEBUG INFO ===");
                Debug.WriteLine($"Has Cookie: {hasCookie}");
                Debug.WriteLine($"Is Authenticated: {isAuthenticated}");
                Debug.WriteLine($"User Claims Count: {User?.Claims?.Count() ?? 0}");

                if (User?.Claims != null)
                {
                    foreach (var claim in User.Claims)
                    {
                        Debug.WriteLine($"Claim - Type: {claim.Type}, Value: {claim.Value}");
                    }
                }

                string? userIdString = JwtHelper.GetUserIdFromClaims(User);
                string? userRoleString = JwtHelper.GetUserRoleFromClaims(User);

                Debug.WriteLine($"UserId String: {userIdString ?? "NULL"}");
                Debug.WriteLine($"Role String: {userRoleString ?? "NULL"}");

                if (string.IsNullOrEmpty(userIdString))
                {
                    Debug.WriteLine("ERROR: UserId is null or empty");
                    return Unauthorized(new { message = "User ID not found in claims." });
                }

                if (!Guid.TryParse(userIdString, out Guid userId))
                {
                    Debug.WriteLine($"ERROR: Cannot parse UserId '{userIdString}' to Guid");
                    return Unauthorized(new { message = "Invalid user ID format." });
                }

                if (string.IsNullOrEmpty(userRoleString))
                {
                    Debug.WriteLine("ERROR: Role is null or empty");
                    return Unauthorized(new { message = "User role not found in claims." });
                }

                if (!Enum.TryParse<UserRole>(userRoleString, out UserRole userRole))
                {
                    Debug.WriteLine($"ERROR: Cannot parse Role '{userRoleString}' to UserRole enum");
                    return Unauthorized(new { message = "Invalid user role." });
                }

                Debug.WriteLine($"SUCCESS: UserId={userId}, Role={userRole}");

                return Ok(new
                {
                    userId = userId.ToString(),
                    userRole = userRole.ToString(),
                    isAuthenticated = true,
                    message = "Token validation successful!"
                });
            }
            catch (Exception ex)
            {
                Debug.WriteLine($"=== EXCEPTION ===");
                Debug.WriteLine($"Message: {ex.Message}");
                Debug.WriteLine($"Stack Trace: {ex.StackTrace}");
                Debug.WriteLine($"Inner Exception: {ex.InnerException?.Message}");

                return StatusCode(500, new
                {
                    message = "Internal server error",
                    error = ex.Message,
                    stackTrace = ex.StackTrace
                });
            }
        }
    }
}