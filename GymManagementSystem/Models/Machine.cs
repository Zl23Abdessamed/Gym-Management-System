using GymManagementSystem.Shared;
using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.Models
{
    public class Machine
    {
        [Required, Key] public Guid MachineId { get; set; }
        [Required] public string Name { get; set; }
        public MachineCategory Category { get; set; }
        public string? ImageUrl { get; set; } = "";
        public decimal? MinWeight { get; set; }
        public decimal? MaxWeight { get; set; }
        public int? Quantity { get; set; }
        [Required] public MachineStatus MachineStatus { get; set; } = MachineStatus.Operational;
        public DateTime LastMaintenanceDate { get; set; }
        [Required] public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; }

        // ForeignKeys
        [Required] public Guid GymId { get; set; }

        // Navigation Properties
        public Gym Gym { get; set; }

    }
}
