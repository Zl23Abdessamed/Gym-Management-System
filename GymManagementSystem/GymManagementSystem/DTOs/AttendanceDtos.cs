using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.DTOs
{
    public class SessionAttendanceResponseDto
    {
        public Guid AttendanceId { get; set; }
        public Guid MemberId { get; set; }
        public string MemberName { get; set; }
        public DateTime AttendanceDate { get; set; }
        public DateTime? CheckInTime { get; set; }
        public DateTime? CheckOutTime { get; set; }
        public bool SessionDeducted { get; set; }
        public string Notes { get; set; }
    }

    public class SessionAttendanceListResponseDto
    {
        public Guid AttendanceId { get; set; }
        public string MemberName { get; set; }
        public DateTime AttendanceDate { get; set; }
        public DateTime? CheckInTime { get; set; }
        public DateTime? CheckOutTime { get; set; }
        public bool SessionDeducted { get; set; }
    }

    public class NonCheckedOutAttendanceResponseDto
    {
        public Guid AttendanceId { get; set; }
        public Guid MemberId { get; set; }
        public string MemberName { get; set; }
        public DateTime AttendanceDate { get; set; }
        public DateTime? CheckInTime { get; set; }
    }

    public class UpdateSessionAttendanceRequestDto
    {
        public DateTime? AttendanceDate { get; set; }

        public DateTime? CheckInTime { get; set; }

        public DateTime? CheckOutTime { get; set; }

        public bool? SessionDeducted { get; set; }

        public string? Notes { get; set; }
    }

    public class CheckInRequestDto
    {
        [Required]
        public Guid MemberId { get; set; }

        public DateTime? CheckInTime { get; set; }
    }

    public class CheckOutRequestDto
    {
        [Required]
        public Guid AttendanceId { get; set; }

        public DateTime? CheckOutTime { get; set; }
    }
}