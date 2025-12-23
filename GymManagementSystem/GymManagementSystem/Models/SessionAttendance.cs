using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.Models
{
    public class SessionAttendance
    {
        [Key] public Guid AttendanceId { get; set; }

        [Required] public DateTime AttendanceDate { get; set; }

        public DateTime? CheckInTime { get; set; }
        public DateTime? CheckOutTime { get; set; }

        public bool SessionDeducted { get; set; } = true;

        public string Notes { get; set; }

        // ForeignKeys
        [Required] public Guid MemberId { get; set; }

        // Navigation Properties
        public Member Member { get; set; }
    }

}
