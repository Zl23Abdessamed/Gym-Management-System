using GymManagementSystem.Data;
using GymManagementSystem.DTOs;
using GymManagementSystem.Models;
using Microsoft.EntityFrameworkCore;

namespace GymManagementSystem.Services
{
    public interface IMemberNotesService
    {
        Task<MemberNoteResponseDto?> GetNoteByIdAsync(Guid noteId);
        Task<IEnumerable<MemberNoteListResponseDto>> GetMemberNotesAsync(Guid memberId);
        Task<MemberNoteResponseDto> CreateNoteAsync(CreateMemberNoteRequestDto createMemberNoteDto);
        Task<MemberNoteResponseDto?> UpdateNoteAsync(Guid noteId, UpdateMemberNoteRequestDto updateMemberNoteDto);
        Task<bool> DeleteNoteAsync(Guid noteId);
    }

    public class MemberNotesService : IMemberNotesService
    {
        private readonly AppDbContext _context;

        public MemberNotesService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<MemberNoteResponseDto?> GetNoteByIdAsync(Guid noteId)
        {
            return await _context.MemberNotes
                .Include(n => n.Member)
                .Where(n => n.NoteId == noteId)
                .Select(n => new MemberNoteResponseDto
                {
                    NoteId = n.NoteId,
                    MemberId = n.MemberId,
                    MemberName = n.Member.FullName,
                    Title = n.Title,
                    Schema = n.Schema,
                    CreatedAt = n.CreatedAt,
                    UpdatedAt = n.UpdatedAt
                })
                .FirstOrDefaultAsync();
        }

        public async Task<IEnumerable<MemberNoteListResponseDto>> GetMemberNotesAsync(Guid memberId)
        {
            return await _context.MemberNotes
                .Where(n => n.MemberId == memberId)
                .OrderByDescending(n => n.CreatedAt)
                .Select(n => new MemberNoteListResponseDto
                {
                    NoteId = n.NoteId,
                    Title = n.Title,
                    CreatedAt = n.CreatedAt,
                    UpdatedAt = n.UpdatedAt
                })
                .ToListAsync();
        }

        public async Task<MemberNoteResponseDto> CreateNoteAsync(CreateMemberNoteRequestDto createMemberNoteDto)
        {
            var note = new MemberNote
            {
                NoteId = Guid.NewGuid(),
                MemberId = createMemberNoteDto.MemberId,
                Title = createMemberNoteDto.Title,
                Schema = createMemberNoteDto.Schema,
                CreatedAt = DateTime.UtcNow
            };

            _context.MemberNotes.Add(note);
            await _context.SaveChangesAsync();

            var member = await _context.Members.FindAsync(createMemberNoteDto.MemberId);

            return new MemberNoteResponseDto
            {
                NoteId = note.NoteId,
                MemberId = note.MemberId,
                MemberName = member?.FullName ?? "",
                Title = note.Title,
                Schema = note.Schema,
                CreatedAt = note.CreatedAt,
                UpdatedAt = note.UpdatedAt
            };
        }

        public async Task<MemberNoteResponseDto?> UpdateNoteAsync(Guid noteId, UpdateMemberNoteRequestDto updateMemberNoteDto)
        {
            var note = await _context.MemberNotes.Include(n => n.Member).FirstOrDefaultAsync(n => n.NoteId == noteId);
            if (note == null) return null;

            if (!string.IsNullOrWhiteSpace(updateMemberNoteDto.Title))
                note.Title = updateMemberNoteDto.Title;

            if (!string.IsNullOrWhiteSpace(updateMemberNoteDto.Schema))
                note.Schema = updateMemberNoteDto.Schema;

            note.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return new MemberNoteResponseDto
            {
                NoteId = note.NoteId,
                MemberId = note.MemberId,
                MemberName = note.Member.FullName,
                Title = note.Title,
                Schema = note.Schema,
                CreatedAt = note.CreatedAt,
                UpdatedAt = note.UpdatedAt
            };
        }

        public async Task<bool> DeleteNoteAsync(Guid noteId)
        {
            var note = await _context.MemberNotes.FindAsync(noteId);
            if (note == null) return false;

            _context.MemberNotes.Remove(note);
            await _context.SaveChangesAsync();
            return true;
        }
    }
}
