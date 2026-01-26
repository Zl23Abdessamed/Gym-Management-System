using GymManagementSystem.DTOs;
using GymManagementSystem.Services;
using Microsoft.AspNetCore.Mvc;

namespace GymManagementSystem.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    public class MemberNotesController : ControllerBase
    {
        private readonly IMemberNotesService _service;

        public MemberNotesController(IMemberNotesService service)
        {
            _service = service;
        }

        [HttpGet("member/{memberId}")]
        public async Task<IActionResult> GetNotesByMember(Guid memberId)
        {
            var notes = await _service.GetMemberNotesAsync(memberId);
            return Ok(notes);
        }

        [HttpGet("{noteId}")]
        public async Task<IActionResult> GetNote(Guid noteId)
        {
            var note = await _service.GetNoteByIdAsync(noteId);
            if (note == null) return NotFound();

            return Ok(note);
        }

        [HttpPost]
        public async Task<IActionResult> CreateNote(CreateMemberNoteRequestDto dto)
        {
            var created = await _service.CreateNoteAsync(dto);
            return CreatedAtAction(nameof(GetNote), new { noteId = created.NoteId }, created);
        }

        [HttpPut("{noteId}")]
        public async Task<IActionResult> UpdateNote(Guid noteId, UpdateMemberNoteRequestDto dto)
        {
            var updated = await _service.UpdateNoteAsync(noteId, dto);
            if (updated == null) return NotFound();

            return Ok(updated);
        }

        [HttpDelete("{noteId}")]
        public async Task<IActionResult> DeleteNote(Guid noteId)
        {
            var success = await _service.DeleteNoteAsync(noteId);
            if (!success) return NotFound();

            return NoContent();
        }
    }
}
