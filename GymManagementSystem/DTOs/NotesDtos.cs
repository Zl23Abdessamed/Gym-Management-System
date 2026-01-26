using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.DTOs
{
    public class MemberNoteResponseDto
    {
        public Guid NoteId { get; set; }
        public Guid MemberId { get; set; }
        public string MemberName { get; set; }
        public string Title { get; set; }
        public string Schema { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    public class MemberNoteListResponseDto
    {
        public Guid NoteId { get; set; }
        public string Title { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime? UpdatedAt { get; set; }
    }

    public class CreateMemberNoteRequestDto
    {
        [Required]
        public Guid MemberId { get; set; }

        [Required, MaxLength(100)]
        public string Title { get; set; }

        [Required]
        public string Schema { get; set; }
    }

    public class UpdateMemberNoteRequestDto
    {
        [MaxLength(100)]
        public string? Title { get; set; }

        public string? Schema { get; set; }
    }
}