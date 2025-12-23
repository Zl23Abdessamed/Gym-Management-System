using GymManagementSystem.Shared;
using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.DTOs
{
    public class MemberWorkoutResponseDto
    {
        public Guid WorkoutId { get; set; }
        public Guid MemberId { get; set; }
        public string MemberName { get; set; }
        public DateTime WorkoutDate { get; set; }
        public TimeSpan WorkoutTime { get; set; }
        public WorkoutStatus Status { get; set; }
        public string Notes { get; set; }
        public int? DurationMinutes { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    public class MemberWorkoutListResponseDto
    {
        public Guid WorkoutId { get; set; }
        public DateTime WorkoutDate { get; set; }
        public TimeSpan WorkoutTime { get; set; }
        public WorkoutStatus Status { get; set; }
        public int? DurationMinutes { get; set; }
    }

    public class CreateMemberWorkoutRequestDto
    {
        [Required]
        public Guid MemberId { get; set; }

        [Required]
        public DateTime WorkoutDate { get; set; }

        [Required]
        public TimeSpan WorkoutTime { get; set; }

        public WorkoutStatus Status { get; set; } = WorkoutStatus.Planned;

        public string? Notes { get; set; }

        public int? DurationMinutes { get; set; }
    }

    public class UpdateMemberWorkoutRequestDto
    {
        public DateTime? WorkoutDate { get; set; }

        public TimeSpan? WorkoutTime { get; set; }

        public WorkoutStatus? Status { get; set; }

        public string? Notes { get; set; }

        public int? DurationMinutes { get; set; }
    }

    public class WorkoutCalendarResponseDto
    {
        public DateTime Date { get; set; }
        public List<MemberWorkoutListResponseDto> Workouts { get; set; }
    }
}