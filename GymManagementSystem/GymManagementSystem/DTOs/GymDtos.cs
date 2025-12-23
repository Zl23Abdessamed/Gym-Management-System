using GymManagementSystem.Shared;
using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.DTOs
{
   
    public class GymResponseDto
    {
        public Guid GymId { get; set; }
        public string GymName { get; set; }
        public string Address { get; set; }
        public string Email { get; set; }
        public string PhoneNumber { get; set; }
        public Guid OwnerId { get; set; }
        public string OwnerName { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    // GET - List Response DTO
    public class GymListResponseDto
    {
        public Guid GymId { get; set; }
        public string GymName { get; set; }
        public string Address { get; set; }
        public string PhoneNumber { get; set; }
    }

    // POST - Create Request DTO
    public class CreateGymRequestDto
    {
        [Required, MaxLength(100)]
        public string GymName { get; set; }

        [Required, MaxLength(200)]
        public string Address { get; set; }

        [Required, MaxLength(100), EmailAddress]
        public string Email { get; set; }

        [Required, MaxLength(20), Phone]
        public string PhoneNumber { get; set; }

        [Required]
        public Guid OwnerId { get; set; }
    }

    // PUT/PATCH - Update Request DTO
    public class UpdateGymRequestDto
    {
        [MaxLength(100)]
        public string? GymName { get; set; }

        [MaxLength(200)]
        public string? Address { get; set; }

        [MaxLength(100), EmailAddress]
        public string? Email { get; set; }

        [MaxLength(20), Phone]
        public string? PhoneNumber { get; set; }
    }

    public class GymHoursResponseDto
    {
        public Guid GymHoursId { get; set; }
        public Guid GymId { get; set; }
        public DayOfWeek DayOfWeek { get; set; }
        public TimeSpan OpeningTime { get; set; }
        public TimeSpan ClosingTime { get; set; }
        public bool IsClosed { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class GymHoursListResponseDto
    {
        public Guid GymHoursId { get; set; }
        public DayOfWeek DayOfWeek { get; set; }
        public TimeSpan OpeningTime { get; set; }
        public TimeSpan ClosingTime { get; set; }
        public bool IsClosed { get; set; }
    }

    public class CreateGymHoursRequestDto
    {
        [Required]
        public Guid GymId { get; set; }

        [Required]
        public DayOfWeek DayOfWeek { get; set; }

        [Required]
        public TimeSpan OpeningTime { get; set; }

        [Required]
        public TimeSpan ClosingTime { get; set; }

        public bool IsClosed { get; set; } = false;
    }

    public class UpdateGymHoursRequestDto
    {
        public TimeSpan? OpeningTime { get; set; }

        public TimeSpan? ClosingTime { get; set; }

        public bool? IsClosed { get; set; }
    }

       public class GymCalendarResponseDto
    {
        public Guid CalendarId { get; set; }
        public Guid GymId { get; set; }
        public DateTime EventDate { get; set; }
        public EventType EventType { get; set; }
        public TimeSpan? OpeningTime { get; set; }
        public TimeSpan? ClosingTime { get; set; }
        public string Notes { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class GymCalendarListResponseDto
    {
        public Guid CalendarId { get; set; }
        public DateTime EventDate { get; set; }
        public EventType EventType { get; set; }
        public string Notes { get; set; }
    }

    public class CreateGymCalendarRequestDto
    {
        [Required]
        public Guid GymId { get; set; }

        [Required]
        public DateTime EventDate { get; set; }

        [Required]
        public EventType EventType { get; set; }

        public TimeSpan? OpeningTime { get; set; }

        public TimeSpan? ClosingTime { get; set; }

        public string? Notes { get; set; }
    }

    public class UpdateGymCalendarRequestDto
    {
        public DateTime? EventDate { get; set; }

        public EventType? EventType { get; set; }

        public TimeSpan? OpeningTime { get; set; }

        public TimeSpan? ClosingTime { get; set; }

        public string? Notes { get; set; }
    }

}