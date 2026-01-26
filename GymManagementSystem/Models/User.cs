using Microsoft.AspNetCore.Identity;
using System.ComponentModel.DataAnnotations;
using GymManagementSystem.Shared;

namespace GymManagementSystem.Models
{
    public class User
    {
        [Key] public Guid UserId { get; set; }
        [Required, MaxLength(100)] public string FullName { get; set; }
        [Required, MaxLength(100) , EmailAddress] public string Email { get; set; }
        [Required] public string PasswordHash { get; set; }
        [MaxLength(20) , Phone] public string? PhoneNumber { get; set; }
        [Required] public UserRole Role { get; set; }
        [Required] public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }

        // ForeignKeys
        public Guid? gymId { get; set; }

        // Navigation Properties
        public Gym? gym { get; set; }

    }

    public class Coach : User
    {
        [Required] public Guid GymId { get; set; }
        [Required] public Guid OwnerId { get; set; }

        public decimal? Salary { get; set; }
        [Required] public CoachSpecialization Specialization { get; set; }
        [Required] public DateTime HireDate { get; set; }
        public TimeSpan? WorkStartTime { get; set; }
        public TimeSpan? WorkEndTime { get; set; }

    }
    public class Member : User
    {
        [Required] public Guid GymId { get; set; }
        [Required] public Guid OwnerId { get; set; }
        [Required] public MembershipType MembershipType { get; set; }   
        [Required] public DateTime MembershipStartDate { get; set; }
        [Required] public DateTime MembershipEndDate { get; set; }
        public int? SessionsRemaining { get; set; }

        public decimal? Height { get; set; }
        public decimal? Weight { get; set; }

    }

    public class MemberWorkout
    {
        [Key] public Guid WorkoutId { get; set; }

        [Required] public DateTime WorkoutDate { get; set; }

        [Required] public TimeSpan WorkoutTime { get; set; }

        public WorkoutStatus Status { get; set; } = WorkoutStatus.Planned;

        public string Notes { get; set; }

        public int? DurationMinutes { get; set; }

        [Required] public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }

        // ForeignKeys
        [Required] public Guid MemberId { get; set; }

        // Navigation Properties
        public Member Member { get; set; }
    }

    public class MemberNote
    {
        [Key] public Guid NoteId { get; set; }


        [Required, MaxLength(100)] public string Title { get; set; }

        [Required] public string Schema { get; set; } = "{}";

        [Required] public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime? UpdatedAt { get; set; }

        // ForeignKeys
        [Required] public Guid MemberId { get; set; }

        // Navigation Properties
        public Member Member { get; set; }
    }


}
