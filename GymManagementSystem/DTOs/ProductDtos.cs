using GymManagementSystem.Shared;
using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.DTOs
{
    public class ProductResponseDto
    {
        public Guid ProductId { get; set; }
        public string Name { get; set; }
        public string Description { get; set; }
        public ProductCategory Category { get; set; }
        public decimal Price { get; set; }
        public int Quantity { get; set; }
        public string? ImageUrl { get; set; }
        public Guid GymId { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class ProductListResponseDto
    {
        public Guid ProductId { get; set; }
        public string Name { get; set; }
        public ProductCategory Category { get; set; }
        public decimal Price { get; set; }
        public int Quantity { get; set; }
        public string ImageUrl { get; set; }
    }

    public class CreateProductRequestDto
    {
        [Required, MaxLength(100)]
        public string Name { get; set; }

        [MaxLength(200)]
        public string? Description { get; set; }

        [Required]
        public ProductCategory Category { get; set; }

        [Required, Range(0, double.MaxValue)]
        public decimal Price { get; set; }

        [Range(0, int.MaxValue)]
        public int Quantity { get; set; } = 1;

        public string? ImageUrl { get; set; }

        [Required]
        public Guid GymId { get; set; }
    }

    public class UpdateProductRequestDto
    {
        [MaxLength(100)]
        public string? Name { get; set; }

        [MaxLength(200)]
        public string? Description { get; set; }

        public ProductCategory? Category { get; set; }

        [Range(0, double.MaxValue)]
        public decimal? Price { get; set; }

        [Range(0, int.MaxValue)]
        public int? Quantity { get; set; }

        public string? ImageUrl { get; set; }
    }

    public class SalesTransactionResponseDto
    {
        public Guid TransactionId { get; set; }
        public Guid MemberId { get; set; }
        public string MemberName { get; set; }
        public Guid ProductId { get; set; }
        public string ProductName { get; set; }
        public int Quantity { get; set; }
        public decimal TotalPrice { get; set; }
        public DateTime TransactionDate { get; set; }
        public string PaymentMethod { get; set; }
    }

    public class SalesTransactionListResponseDto
    {
        public Guid TransactionId { get; set; }
        public string MemberName { get; set; }
        public string ProductName { get; set; }
        public int Quantity { get; set; }
        public decimal TotalPrice { get; set; }
        public DateTime TransactionDate { get; set; }
    }

    public class CreateSalesTransactionRequestDto
    {
        [Required]
        public Guid MemberId { get; set; }

        [Required]
        public Guid ProductId { get; set; }

        [Required, Range(1, int.MaxValue)]
        public int Quantity { get; set; }

        [Required, Range(0, double.MaxValue)]
        public decimal TotalPrice { get; set; }

        [Required, MaxLength(50)]
        public string PaymentMethod { get; set; }
    }

}