using GymManagementSystem.DTOs;
using GymManagementSystem.Helpers;
using GymManagementSystem.Services;
using GymManagementSystem.Shared;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]

    public class MemberController : ControllerBase
    {
        private readonly IMemberService _memberService;

        public MemberController(IMemberService memberService)
        {
            _memberService = memberService;
        }

        [HttpPost]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> RegisterMember(CreateMemberRequestDto createMemberRequestDto)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);

                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }
                ;

                var result = await _memberService.CreateMember(createMemberRequestDto , ownerId);
                return Ok(result);

            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{memberId}")]
        [Authorize(Roles = "Owner,Member")]
        public async Task<IActionResult> UpdateMember(Guid memberId ,UpdateMemberRequestDto updateMemberRequestDto)
        {
            try
            {
                string userIdString = JwtHelper.GetUserIdFromClaims(User);
                string userRoleString = JwtHelper.GetUserRoleFromClaims(User);
                if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId) ||
                    string.IsNullOrEmpty(userRoleString) || !Enum.TryParse<UserRole>(userRoleString, out UserRole userRole))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }
                ;
                var updatedMember = await _memberService.UpdateMember(memberId , userRole , updateMemberRequestDto);
                return Ok(updatedMember);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{memberId}")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> DeleteMember(Guid memberId , [FromQuery] Guid gymId)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);
                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }
                ;
                await _memberService.DeleteMember(memberId , ownerId);
                return Ok(new { message = "Member deleted successfully." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> GetAllMembers([FromQuery] Guid gymId)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);
                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }
                ;
                var members = await _memberService.GetMembersByGymId(gymId , ownerId);
                return Ok(members);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("{memberId}")]
        [Authorize]
        public async Task<IActionResult> GetMemberById(Guid memberId , [FromQuery] Guid gymId)
        {
            try
            {
                string userIdString = JwtHelper.GetUserIdFromClaims(User);
                string userRoleString = JwtHelper.GetUserRoleFromClaims(User);
                if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId) ||
                    string.IsNullOrEmpty(userRoleString) || !Enum.TryParse<UserRole>(userRoleString, out UserRole userRole))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }
                ;
                var member = await _memberService.GetMember(memberId , userId , gymId , userRole);
                return Ok(member);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}
