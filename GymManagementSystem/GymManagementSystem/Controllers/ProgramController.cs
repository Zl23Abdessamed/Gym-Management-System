using GymManagementSystem.DTOs;
using GymManagementSystem.Helpers;
using GymManagementSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProgramController : ControllerBase
    {
        private readonly IProgramService _programService;

        public ProgramController(IProgramService programService)
        {
            _programService = programService;
        }

        [HttpPost("")]
        [Authorize(Roles = "Owner,Coach")]
        public async Task<IActionResult> CreateProgram(CreateProgramRequestDto dto)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);
                if (!Guid.TryParse(ownerIdString, out _))
                    return Unauthorized(new { message = "Invalid user authentication." });

                var result = await _programService.CreateProgram(dto);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("{programId}")]
        [Authorize]
        public async Task<IActionResult> GetProgramById(Guid programId, [FromQuery] Guid gymId)
        {
            try
            {
                string userIdString = JwtHelper.GetUserIdFromClaims(User);
                if (!Guid.TryParse(userIdString, out _))
                    return Unauthorized(new { message = "Invalid user authentication." });

                var result = await _programService.GetProgramById(programId, gymId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("")]
        [Authorize]
        public async Task<IActionResult> GetProgramsByGymId([FromQuery] Guid gymId)
        {
            try
            {
                string userIdString = JwtHelper.GetUserIdFromClaims(User);
                if (!Guid.TryParse(userIdString, out _))
                    return Unauthorized(new { message = "Invalid user authentication." });

                var result = await _programService.GetProgramsByGymId(gymId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{programId}")]
        [Authorize(Roles ="Coach,Owner")]
        public async Task<IActionResult> UpdateProgram(Guid programId, [FromQuery] Guid gymId, UpdateProgramRequestDto dto)
        {
            try
            {
                string userIdString = JwtHelper.GetUserIdFromClaims(User);
                if (!Guid.TryParse(userIdString, out _))
                    return Unauthorized(new { message = "Invalid user authentication." });

                var result = await _programService.UpdateProgram(programId, gymId, dto);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{programId}")]
        [Authorize(Roles = "Owner,Coach")]
        public async Task<IActionResult> DeleteProgram(Guid programId, [FromQuery] Guid gymId)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);
                if (!Guid.TryParse(ownerIdString, out _))
                    return Unauthorized(new { message = "Invalid user authentication." });

                await _programService.DeleteProgram(programId, gymId);
                return Ok(new { message = "Program deleted successfully." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
