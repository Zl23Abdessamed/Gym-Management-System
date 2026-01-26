using GymManagementSystem.Shared;
using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.Models
{
    public class Gym
    {
        [Required , Key] public Guid GymId { get; set; }
        [Required] public string GymName { get; set; }
        [Required] public string Address { get; set; }
        [MaxLength(100), EmailAddress] public string Email { get; set; }
        [MaxLength(20), Phone] public string PhoneNumber { get; set; }
        [Required] public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; }


        // ForeignKeys
        [Required] public Guid OwnerId { get; set; }

        // Navigation Properties
        public User Owner { get; set; }

    }

    public class GymHours
    {
        [Required , Key] public Guid GymHoursId { get; set; }
        [Required] public DayOfWeek DayOfWeek { get; set; }
        [Required] public TimeSpan OpeningTime { get; set; }
        [Required] public TimeSpan ClosingTime { get; set; }
        public bool IsClosed { get; set; } = false;
        [Required] public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        // ForeignKeys
        [Required] public Guid GymId { get; set; }

        // Navigation Properties
        public Gym Gym { get; set; }
    }

    public class GymCalendar
    {
        [Key] public Guid CalendarId { get; set; }

        [Required] public Guid GymId { get; set; }
        public Gym Gym { get; set; }

        [Required] public DateTime EventDate { get; set; }

        [Required] public EventType EventType { get; set; }

        public TimeSpan? OpeningTime { get; set; }
        public TimeSpan? ClosingTime { get; set; }

        public string Notes { get; set; }

        [Required] public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    }
}
