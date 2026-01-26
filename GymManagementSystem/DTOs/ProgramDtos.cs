using GymManagementSystem.Shared;
using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.DTOs
{
    public class ProgramResponseDto
    {
        public Guid ProgramId { get; set; }
        public ProgramType ProgramType { get; set; }
        public string Title { get; set; }
        public string Schema { get; set; }
        public Guid GymId { get; set; }
        public string GymName { get; set; }
        public Guid CoachId { get; set; }
        public string CoachName { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }

    public class ProgramListResponseDto
    {
        public Guid ProgramId { get; set; }
        public ProgramType ProgramType { get; set; }
        public string Title { get; set; }
        public string CoachName { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class CreateProgramRequestDto
    {
        [Required]
        public ProgramType ProgramType { get; set; }

        [Required, MaxLength(100)]
        public string Title { get; set; }

        public string? Schema { get; set; } = String.Empty;

        [Required]
        public Guid GymId { get; set; }

        [Required]
        public Guid CoachId { get; set; }
    }

    public class UpdateProgramRequestDto
    {
        public ProgramType? ProgramType { get; set; }

        [MaxLength(100)]
        public string? Title { get; set; }

        public string? Schema { get; set; }
    }
}