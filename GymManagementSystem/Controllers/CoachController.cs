using GymManagementSystem.DTOs;
using GymManagementSystem.Helpers;
using GymManagementSystem.Services;
using GymManagementSystem.Shared;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using System.Diagnostics;

namespace GymManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class CoachController : ControllerBase
    {
        private readonly ICoachService _coachService;

        public CoachController(ICoachService coachService)
        {
            _coachService = coachService;
        }

        [HttpPost("")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> RegisterCoach(CreateCoachRequestDto createCoachRequestDto , [FromQuery] Guid gymId)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);

                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                };

                var result = await _coachService.RegisterCoach(createCoachRequestDto, ownerId , gymId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{coachId}")]
        [Authorize(Roles = "Owner")]
        
        public async Task<IActionResult> DeleteCoach(Guid coachId, [FromQuery] Guid gymId)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);
                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                };
                await _coachService.DeleteCoach(coachId, ownerId, gymId);
                return Ok(new { message = "Coach deleted successfully." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("")]
        [Authorize(Roles ="Owner")]
        public async Task<IActionResult> GetAllCoaches()
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);
                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }
                ;

                var result = await _coachService.GetCoaches(ownerId);
                return Ok(result);
            }
            catch(Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("{coachId}")]
        [Authorize(Roles = "Owner,Coach")]
        public async Task<IActionResult> GetCoach(Guid coachId ,[FromQuery] Guid gymId)
        {
            try
            {
                string userIdString = JwtHelper.GetUserIdFromClaims(User);
                string userRoleString = JwtHelper.GetUserRoleFromClaims(User);
                if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId) ||
                    string.IsNullOrEmpty(userRoleString) || !Enum.TryParse<UserRole>(userRoleString, out UserRole userRole))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                };
                var result = await _coachService.GetCoach(coachId, userId, userRole , gymId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{coachId}")]
        [Authorize(Roles = "Owner,Coach")]
        public async Task<IActionResult> UpdateCoach(UpdateCoachRequestDto updateCoachRequestDto)
        {
            try
            {
                string userIdString = JwtHelper.GetUserIdFromClaims(User);
                string userRoleString = JwtHelper.GetUserRoleFromClaims(User);
                if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId) ||
                    string.IsNullOrEmpty(userRoleString) || !Enum.TryParse<UserRole>(userRoleString, out UserRole userRole))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                };
               
                var result = await _coachService.UpdateCoach(updateCoachRequestDto, userId, userRole);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}