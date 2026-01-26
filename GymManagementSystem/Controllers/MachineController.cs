using GymManagementSystem.DTOs;
using GymManagementSystem.Helpers;
using GymManagementSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize] 
    public class MachineController : ControllerBase
    {
        private readonly IMachineService _machineService;

        public MachineController(IMachineService machineService)
        {
            _machineService = machineService;
        }

        [HttpPost]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> CreateMachine([FromBody] CreateMachineRequestDto createMachineRequestDto)
        {
            try
            {
                var ownerIdString = JwtHelper.GetUserIdFromClaims(User);
                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                    return Unauthorized(new { message = "Invalid user authentication." });

                var result = await _machineService.CreateMachineAsync(createMachineRequestDto, createMachineRequestDto.GymId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("")]
        [Authorize]
        public async Task<IActionResult> GetMachinesByGymId([FromQuery] Guid gymId)
        {
            try
            {
                var userIdString = JwtHelper.GetUserIdFromClaims(User);
                if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
                    return Unauthorized(new { message = "Invalid user authentication." });

                var result = await _machineService.GetMachinesByGymIdAsync(gymId, userId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("{machineId}")]
        public async Task<IActionResult> GetMachineById(Guid machineId, [FromQuery] Guid gymId)
        {
            try
            {
                var userIdString = JwtHelper.GetUserIdFromClaims(User);
                if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
                    return Unauthorized(new { message = "Invalid user authentication." });

                var result = await _machineService.GetMachineById(machineId, gymId, userId);
                return Ok(result);
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "Machine not found or you do not have access." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{machineId}")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> UpdateMachine(Guid machineId, [FromQuery] Guid gymId, [FromBody] UpdateMachineRequestDto updateMachineRequestDto)
        {
            try
            {
                var ownerIdString = JwtHelper.GetUserIdFromClaims(User);
                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                    return Unauthorized(new { message = "Invalid user authentication." });

                var result = await _machineService.UpdateMachineAsync(updateMachineRequestDto, machineId, gymId, ownerId);
                return Ok(result);
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "Machine not found or you do not have permission to update it." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{machineId}")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> DeleteMachine(Guid machineId, [FromQuery] Guid gymId)
        {
            try
            {
                var ownerIdString = JwtHelper.GetUserIdFromClaims(User);
                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                    return Unauthorized(new { message = "Invalid user authentication." });

                await _machineService.DeleteMachineAsync(machineId, gymId, ownerId);
                return Ok(new { message = "Machine deleted successfully." });
            }
            catch (KeyNotFoundException)
            {
                return NotFound(new { message = "Machine not found or you do not have permission to delete it." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}