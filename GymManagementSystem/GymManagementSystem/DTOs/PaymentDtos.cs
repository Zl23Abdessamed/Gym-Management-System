using GymManagementSystem.Shared;
using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.DTOs
{
    public class PaymentResponseDto
    {
        public Guid PaymentId { get; set; }
        public Guid MemberId { get; set; }
        public string MemberName { get; set; }
        public decimal Amount { get; set; }
        public DateTime PaymentDate { get; set; }
        public PaymentMethod? PaymentMethod { get; set; }
        public PaymentFor PaymentFor { get; set; }
        public PaymentStatus Status { get; set; }
        public string Notes { get; set; }
    }

    public class PaymentListResponseDto
    {
        public Guid PaymentId { get; set; }
        public string MemberName { get; set; }
        public Guid MemberId { get; set; }
        public decimal Amount { get; set; }
        public DateTime PaymentDate { get; set; }
        public PaymentFor PaymentFor { get; set; }
        public PaymentStatus Status { get; set; }
    }

    public class CreatePaymentRequestDto
    {
        [Required]
        public Guid MemberId { get; set; }

        [Required, Range(0, double.MaxValue)]
        public decimal Amount { get; set; }

        [Required]
        public DateTime PaymentDate { get; set; }

        public PaymentMethod? PaymentMethod { get; set; }

        [Required]
        public PaymentFor PaymentFor { get; set; }

        [Required]
        public PaymentStatus Status { get; set; } = PaymentStatus.Paid;

        public string? Notes { get; set; }
    }

    public class UpdatePaymentRequestDto
    {
        [Range(0, double.MaxValue)]
        public decimal? Amount { get; set; }

        public DateTime? PaymentDate { get; set; }

        public PaymentMethod? PaymentMethod { get; set; }

        public PaymentFor? PaymentFor { get; set; }

        public PaymentStatus? Status { get; set; }

        public string? Notes { get; set; }
    }
}