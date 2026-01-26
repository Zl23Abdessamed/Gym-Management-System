using GymManagementSystem.Shared;
using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.DTOs
{
    public class CoachResponseDto
    {
        public Guid UserId { get; set; }
        public Guid OwnerId { get; set; }

        public string FullName { get; set; }
        public string Email { get; set; }
        public string? PhoneNumber { get; set; }
        public UserRole Role { get; set; }
        public Guid GymId { get; set; }
        public decimal? Salary { get; set; }
        public CoachSpecialization Specialization { get; set; }
        public DateTime HireDate { get; set; }
        public TimeSpan? WorkStartTime { get; set; }
        public TimeSpan? WorkEndTime { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class CoachListResponseDto
    {
        public Guid UserId { get; set; }
        public string FullName { get; set; }
        public string Email { get; set; }
        public string? PhoneNumber { get; set; }
        public CoachSpecialization Specialization { get; set; }
        public decimal? Salary { get; set; }
        public TimeSpan? WorkStartTime { get; set; }
        public TimeSpan? WorkEndTime { get; set; }

    }

    public class CreateCoachRequestDto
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

        public decimal? Salary { get; set; }

        [Required]
        public CoachSpecialization Specialization { get; set; }

        [Required]
        public DateTime HireDate { get; set; }

        public TimeSpan? WorkStartTime { get; set; }

        public TimeSpan? WorkEndTime { get; set; }
    }

    public class UpdateCoachRequestDto
    {
        public Guid UserId { get; set; }
        public Guid GymId { get; set; }
        public Guid OwnerId { get; set; }

        [MaxLength(100)]

        public string? FullName { get; set; }

        [MaxLength(100), EmailAddress]
        public string? Email { get; set; }

        [MaxLength(20), Phone]
        public string? PhoneNumber { get; set; }

        public decimal? Salary { get; set; }

        public CoachSpecialization? Specialization { get; set; }

        public TimeSpan? WorkStartTime { get; set; }

        public TimeSpan? WorkEndTime { get; set; }
    }
}