using GymManagementSystem.DTOs;
using GymManagementSystem.Helpers;
using GymManagementSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class StatisticsController : ControllerBase
    {
        private readonly IStatisticsService _statisticsService;

        public StatisticsController(IStatisticsService statisticsService)
        {
            _statisticsService = statisticsService;
        }

        [HttpGet("owner")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> GetOwnerStats([FromQuery] Guid gymId)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);
                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                    return Unauthorized(new { message = "Invalid user authentication." });

                OwnerStatsDto result = await _statisticsService.GetOwnerStatsAsync(ownerId, gymId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("coach")]
        [Authorize(Roles = "Coach")]
        public async Task<IActionResult> GetCoachStats([FromQuery] Guid gymId)
        {
            try
            {
                string coachIdString = JwtHelper.GetUserIdFromClaims(User);
                if (string.IsNullOrEmpty(coachIdString) || !Guid.TryParse(coachIdString, out Guid coachId))
                    return Unauthorized(new { message = "Invalid user authentication." });

                CoachStatsDto result = await _statisticsService.GetCoachStatsAsync(coachId, gymId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("member")]
        [Authorize(Roles = "Member")]
        public async Task<IActionResult> GetMemberStats([FromQuery] Guid gymId)
        {
            try
            {
                string memberIdString = JwtHelper.GetUserIdFromClaims(User);
                if (string.IsNullOrEmpty(memberIdString) || !Guid.TryParse(memberIdString, out Guid memberId))
                    return Unauthorized(new { message = "Invalid user authentication." });

                MemberStatsDto result = await _statisticsService.GetMemberStatsAsync(memberId, gymId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
