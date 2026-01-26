using GymManagementSystem.Shared;
using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.Models
{
    public class Product
    {
        [Required, Key] public Guid ProductId { get; set; }
        [Required] public string Name { get; set; }
        [MaxLength(200)] public string Description { get; set; }

        [Required] public ProductCategory Category { get; set; }

        public decimal Price { get; set; }
        public int Quantity { get; set; } = 1;
        public string? ImageUrl { get; set; } = "";
        [Required] public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; }

        // ForeignKeys
        [Required] public Guid GymId { get; set; }

        // Navigation Properties
        public Gym Gym { get; set; }

    }
}
