using System.Security.Claims;
using System.IdentityModel.Tokens.Jwt;
using Microsoft.IdentityModel.Tokens;
using GymManagementSystem.Shared;
using System.Diagnostics;

namespace GymManagementSystem.Helpers
{
    public static class JwtHelper
    {
        public static string GenerateToken(string UserId, string Role, JwtSettings JwtSettings)
        {
            Debug.WriteLine(UserId);
            Debug.WriteLine(Role);
            Claim[] claims =
            [
                new Claim(JwtRegisteredClaimNames.Sub, UserId),
                new Claim(ClaimTypes.Role, Role),
                new Claim(JwtRegisteredClaimNames.Jti, Guid.NewGuid().ToString())
            ];

            SymmetricSecurityKey Key = new(System.Text.Encoding.UTF8.GetBytes(JwtSettings.Key));
            SigningCredentials Creds = new(Key, SecurityAlgorithms.HmacSha256);

            JwtSecurityToken Token = new(
                audience: JwtSettings.Audience,
                issuer: JwtSettings.Issuer,
                claims: claims,
                expires: DateTime.UtcNow.AddDays(7),
                signingCredentials: Creds
            );

            return new JwtSecurityTokenHandler().WriteToken(Token);
        }

        public static void SetTokenCookies(HttpResponse Response , string Token)
        {
            CookieOptions Options = new()
            {
                HttpOnly = true,
                Secure = false,
                SameSite = SameSiteMode.Lax,
                Expires = DateTime.UtcNow.AddDays(7),
                Path = "/",
            };
            Response.Cookies.Append("GymManagementSystemJwt", Token, Options);
        }

        public static void RemoveTokenCookies(HttpResponse Response)
        {
            Response.Cookies.Delete("GymManagementSystemJwt");
        }

        public static string? GetUserIdFromClaims(ClaimsPrincipal Principal)
        {
            return Principal.FindFirstValue(ClaimTypes.NameIdentifier);
        }

        public static string? GetUserRoleFromClaims(ClaimsPrincipal Principal)
        {
            return Principal.FindFirstValue(ClaimTypes.Role);
        }

    }
}
