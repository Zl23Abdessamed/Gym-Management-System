using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.Models
{
    public class SalesTransaction
    {
        [Key] public Guid TransactionId { get; set; }


        [Required] public int Quantity { get; set; }

        [Required] public decimal TotalPrice { get; set; }

        [Required] public DateTime TransactionDate { get; set; } = DateTime.UtcNow;

        [Required, MaxLength(50)] public string PaymentMethod { get; set; }


        // ForeignKeys
        [Required] public Guid MemberId { get; set; }
        [Required] public Guid ProductId { get; set; }


        // Navigation Properties
        public Member Member { get; set; }
        public Product Product { get; set; }

    }

}
