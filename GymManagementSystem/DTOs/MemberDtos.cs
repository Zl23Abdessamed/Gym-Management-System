using GymManagementSystem.Shared;
using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.DTOs
{
    public class MemberResponseDto
    {
        public Guid UserId { get; set; }
        public string FullName { get; set; }
        public string Email { get; set; }
        public string? PhoneNumber { get; set; }
        public UserRole Role { get; set; }
        public Guid GymId { get; set; }
        public MembershipType MembershipType { get; set; }
        public DateTime MembershipStartDate { get; set; }
        public DateTime MembershipEndDate { get; set; }
        public int? SessionsRemaining { get; set; }
        public decimal? Height { get; set; }
        public decimal? Weight { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class MemberListResponseDto
    {
        public Guid UserId { get; set; }
        public string FullName { get; set; }
        public string Email { get; set; }
        public MembershipType MembershipType { get; set; }
        public DateTime MembershipEndDate { get; set; }
        public int? SessionsRemaining { get; set; }
    }

    public class CreateMemberRequestDto
    {
        [Required, MaxLength(100)]
        public string FullName { get; set; }

        [Required, MaxLength(100), EmailAddress]
        public string Email { get; set; }

        [Required, MinLength(6)]
        public string Password { get; set; }

        [MaxLength(20), Phone]
        public string? PhoneNumber { get; set; }

        [Required]
        public Guid GymId { get; set; }

        [Required]
        public MembershipType MembershipType { get; set; }

        [Required]
        public DateTime MembershipStartDate { get; set; }

        [Required]
        public DateTime MembershipEndDate { get; set; }

        public int? SessionsRemaining { get; set; }

        public decimal? Height { get; set; }

        public decimal? Weight { get; set; }
    }

    public class UpdateMemberRequestDto
    {
        public Guid UserId { get; set; }

        [MaxLength(100)]
        public string? FullName { get; set; }

        [MaxLength(100), EmailAddress]
        public string? Email { get; set; }

        [MaxLength(20), Phone]
        public string? PhoneNumber { get; set; }

        public MembershipType? MembershipType { get; set; }

        public DateTime? MembershipStartDate { get; set; }

        public DateTime? MembershipEndDate { get; set; }

        public int? SessionsRemaining { get; set; }

        public decimal? Height { get; set; }

        public decimal? Weight { get; set; }
    }
}