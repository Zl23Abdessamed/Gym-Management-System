using GymManagementSystem.DTOs;
using GymManagementSystem.Helpers;
using GymManagementSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class AttendanceController : ControllerBase
    {
        private readonly IAttendanceService _service;

        public AttendanceController(IAttendanceService service)
        {
            _service = service;
        }

        [HttpGet("")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> GetMembersAttendance([FromQuery] Guid gymId)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);
                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }

                var list = await _service.GetMembersAttendanceAsync(gymId, ownerId);
                return Ok(list);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error retrieving members' attendance: {ex.Message}");
            }
        }

        [HttpGet("non-checked-out")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> GetNonCheckedOutAttendances([FromQuery] Guid gymId)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);
                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }

                var list = await _service.GetNonCheckedOutAttendancesAsync(gymId, ownerId);
                return Ok(list);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error retrieving non checked-out attendances: {ex.Message}");
            }
        }

        [HttpGet("member/{memberId}")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> GetMemberAttendance([FromQuery] Guid gymId, Guid memberId)
        {
            try
            {
                var list = await _service.GetMemberAttendanceAsync(gymId, memberId);
                return Ok(list);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error retrieving member attendance: {ex.Message}");
            }
        }

        [HttpGet("{attendanceId}")]
        [Authorize(Roles = "Owner,Member")]
        public async Task<IActionResult> GetAttendance(Guid attendanceId)
        {
            try
            {
                var attendance = await _service.GetAttendanceByIdAsync(attendanceId);
                if (attendance == null) return NotFound();

                return Ok(attendance);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error retrieving attendance: {ex.Message}");
            }
        }

        [HttpPut("{attendanceId}")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> UpdateAttendance([FromBody] UpdateSessionAttendanceRequestDto dto ,[FromRoute]Guid attendanceId)
        {
            try
            {
                var updated = await _service.UpdateAttendanceAsync(attendanceId, dto);
                if (updated == null) return NotFound();

                return Ok(updated);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error updating attendance: {ex.Message}");
            }
        }

        [HttpDelete("{attendanceId}")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> DeleteAttendance(Guid attendanceId)
        {
            try
            {
                var deleted = await _service.DeleteAttendanceAsync(attendanceId);
                if (!deleted) return NotFound();

                return NoContent();
            }
            catch (Exception ex)
            {
                return BadRequest($"Error deleting attendance: {ex.Message}");
            }
        }

        [HttpPost("check-in")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> CheckIn(CheckInRequestDto dto , [FromQuery] Guid gymId)
        {
            try
            {
                var result = await _service.CheckInAsync(gymId, dto);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error during check-in: {ex.Message}");
            }
        }

        [HttpPost("check-out")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> CheckOut(CheckOutRequestDto dto , [FromQuery] Guid gymId)
        {
            try
            {
                var result = await _service.CheckOutAsync(gymId, dto);
                if (result == null) return NotFound();

                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest($"Error during check-out: {ex.Message}");
            }
        }
    }
}
