using GymManagementSystem.DTOs;
using GymManagementSystem.Helpers;
using GymManagementSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class PaymentController : ControllerBase
    {
        private readonly IPaymentService _paymentService;

        public PaymentController(IPaymentService paymentService)
        {
            _paymentService = paymentService;
        }

        [HttpPost("")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> CreatePayment(CreatePaymentRequestDto createPaymentRequestDto)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);

                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }

                var result = await _paymentService.CreatePayment(createPaymentRequestDto);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("{paymentId}")]
        [Authorize]
        public async Task<IActionResult> GetPaymentById(Guid paymentId, [FromQuery] Guid memberId)
        {
            try
            {
                string userIdString = JwtHelper.GetUserIdFromClaims(User);

                if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }

                var result = await _paymentService.GetPaymentById(paymentId, memberId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("member/{memberId}")]
        [Authorize]
        public async Task<IActionResult> GetPaymentsByMemberId(Guid memberId)
        {
            try
            {
                string userIdString = JwtHelper.GetUserIdFromClaims(User);

                if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }

                var result = await _paymentService.GetPaymentsByMemberId(memberId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("gym/{gymId}")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> GetPaymentsByGymId(Guid gymId)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);
                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }
                var result = await _paymentService.GetPaymentsByGymId(ownerId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{paymentId}")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> UpdatePayment(Guid paymentId, [FromQuery] Guid memberId, UpdatePaymentRequestDto updatePaymentRequestDto)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);

                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }

                var result = await _paymentService.UpdatePayment(paymentId, memberId, updatePaymentRequestDto);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{paymentId}")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> DeletePayment(Guid paymentId, [FromQuery] Guid memberId)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);

                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }

                await _paymentService.DeletePayment(paymentId, memberId);
                return Ok(new { message = "Payment deleted successfully." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}