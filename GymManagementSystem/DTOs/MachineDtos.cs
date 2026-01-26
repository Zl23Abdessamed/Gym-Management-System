using GymManagementSystem.Shared;
using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.DTOs
{
    public class MachineResponseDto
    {
        public Guid MachineId { get; set; }
        public string Name { get; set; }
        public MachineCategory Category { get; set; }
        public string? ImageUrl { get; set; }
        public decimal? MinWeight { get; set; }
        public decimal? MaxWeight { get; set; }
        public int? Quantity { get; set; }
        public MachineStatus MachineStatus { get; set; }
        public DateTime LastMaintenanceDate { get; set; }
        public Guid GymId { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class MachineListResponseDto
    {
        public Guid MachineId { get; set; }
        public string Name { get; set; }
        public MachineCategory Category { get; set; }
        public MachineStatus MachineStatus { get; set; }
        public int? Quantity { get; set; }
        public DateTime LastMaintenanceDate { get; set; }
    }

    public class CreateMachineRequestDto
    {
        [Required, MaxLength(100)]
        public string Name { get; set; }

        [Required]
        public MachineCategory Category { get; set; }

        public string? ImageUrl { get; set; }

        public decimal? MinWeight { get; set; }

        public decimal? MaxWeight { get; set; }

        [Range(1, int.MaxValue)]
        public int? Quantity { get; set; }

        [Required]
        public MachineStatus MachineStatus { get; set; } = MachineStatus.Operational;

        public DateTime? LastMaintenanceDate { get; set; }

        [Required]
        public Guid GymId { get; set; }
    }

    public class UpdateMachineRequestDto
    {
        [MaxLength(100)]
        public string? Name { get; set; }

        public MachineCategory? Category { get; set; }

        public string? ImageUrl { get; set; }

        public decimal? MinWeight { get; set; }

        public decimal? MaxWeight { get; set; }

        [Range(1, int.MaxValue)]
        public int? Quantity { get; set; }

        public MachineStatus? MachineStatus { get; set; }

        public DateTime? LastMaintenanceDate { get; set; }
    }
}