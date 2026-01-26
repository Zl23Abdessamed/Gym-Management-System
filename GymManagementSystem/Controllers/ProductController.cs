using GymManagementSystem.DTOs;
using GymManagementSystem.Helpers;
using GymManagementSystem.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace GymManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class ProductController : ControllerBase
    {
        private readonly IProductService _productService;

        public ProductController(IProductService productService)
        {
            _productService = productService;
        }

        [HttpPost("")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> CreateProduct(CreateProductRequestDto createProductRequestDto)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);

                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }

                var result = await _productService.CreateProduct(createProductRequestDto);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("{productId}")]
        [Authorize]
        public async Task<IActionResult> GetProductById(Guid productId, [FromQuery] Guid gymId)
        {
            try
            {
                string userIdString = JwtHelper.GetUserIdFromClaims(User);

                if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }

                var result = await _productService.GetProductById(productId, gymId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpGet("")]
        [Authorize]
        public async Task<IActionResult> GetProductsByGymId([FromQuery] Guid gymId)
        {
            try
            {
                string userIdString = JwtHelper.GetUserIdFromClaims(User);

                if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }

                var result = await _productService.GetProductsByGymId(gymId);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpPut("{productId}")]
        [Authorize]
        public async Task<IActionResult> UpdateProduct(Guid productId, [FromQuery] Guid gymId, UpdateProductRequestDto updateProductRequestDto)
        {
            try
            {
                string userIdString = JwtHelper.GetUserIdFromClaims(User);

                if (string.IsNullOrEmpty(userIdString) || !Guid.TryParse(userIdString, out Guid userId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }

                var result = await _productService.UpdateProduct(productId, gymId, updateProductRequestDto);
                return Ok(result);
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }

        [HttpDelete("{productId}")]
        [Authorize(Roles = "Owner")]
        public async Task<IActionResult> DeleteProduct(Guid productId, [FromQuery] Guid gymId)
        {
            try
            {
                string ownerIdString = JwtHelper.GetUserIdFromClaims(User);

                if (string.IsNullOrEmpty(ownerIdString) || !Guid.TryParse(ownerIdString, out Guid ownerId))
                {
                    return Unauthorized(new { message = "Invalid user authentication." });
                }

                await _productService.DeleteProduct(productId, gymId);
                return Ok(new { message = "Product deleted successfully." });
            }
            catch (Exception ex)
            {
                return BadRequest(new { message = ex.Message });
            }
        }
    }
}