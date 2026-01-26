using GymManagementSystem.Shared;
using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.Models
{
    public class Program
    {
        [Required, Key] public Guid ProgramId { get; set; }
        [Required] public ProgramType ProgramType { get; set; }
        [Required] public string Title {  get; set; }
        [Required] public string Schema { get; set; } = "{}";
        [Required] public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; }


        // ForeignKeys
        [Required] public Guid GymId { get; set; }
        [Required] public Guid CoachId { get; set; }

        // Navigation Properties
        public Gym Gym { get; set; }
        public Coach Coach { get; set; }

    }
}
