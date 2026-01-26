using GymManagementSystem.Shared;
using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.Models
{
    public class Payment
    {
        [Key] public Guid PaymentId { get; set; }


        [Required] public decimal Amount { get; set; }

        [Required] public DateTime PaymentDate { get; set; }

        public PaymentMethod? PaymentMethod { get; set; }

        [Required] public PaymentFor PaymentFor { get; set; }

        public PaymentStatus Status { get; set; } = PaymentStatus.Paid;

        public string Notes { get; set; }

        //Foreign Keys
        [Required] public Guid MemberId { get; set; }

        //Navigation Properties
        public Member Member { get; set; }

    }
}
