using GymManagementSystem.Data;
using GymManagementSystem.DTOs;
using Microsoft.EntityFrameworkCore;

namespace GymManagementSystem.Services
{
    public interface IProgramService
    {
        Task<ProgramResponseDto> CreateProgram(CreateProgramRequestDto createProgramDto);
        Task<ProgramResponseDto> GetProgramById(Guid programId, Guid gymId);
        Task<IEnumerable<ProgramListResponseDto>> GetProgramsByGymId(Guid gymId);
        Task<ProgramResponseDto> UpdateProgram(Guid programId, Guid gymId, UpdateProgramRequestDto updateProgramDto);
        Task DeleteProgram(Guid programId, Guid gymId);
    }

    public class ProgramService : IProgramService
    {
        private readonly AppDbContext _context;
        public ProgramService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<ProgramResponseDto> CreateProgram(CreateProgramRequestDto createProgramDto)
        {
            ArgumentNullException.ThrowIfNull(createProgramDto);

            // Validate that Gym exists
            var gymExists = await _context.Gyms.AnyAsync(g => g.GymId == createProgramDto.GymId);
            if (!gymExists)
                throw new InvalidOperationException("Gym not found.");

            // Validate that Coach exists
            var coachExists = await _context.Coaches.AnyAsync(c => c.UserId == createProgramDto.CoachId);
            if (!coachExists)
                throw new InvalidOperationException("Coach not found.");

            var program = new Models.Program
            {
                ProgramType = createProgramDto.ProgramType,
                Title = createProgramDto.Title,
                Schema = createProgramDto.Schema ?? "{}",
                GymId = createProgramDto.GymId,
                CoachId = createProgramDto.CoachId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Programs.Add(program);
            await _context.SaveChangesAsync();

            var loadedProgram = await _context.Programs
                .Include(p => p.Gym)
                .Include(p => p.Coach)
                .FirstAsync(p => p.ProgramId == program.ProgramId);

            return MapToResponse(loadedProgram);
        }

        public async Task DeleteProgram(Guid programId, Guid gymId)
        {
            var program = await _context.Programs
                .FirstOrDefaultAsync(p => p.ProgramId == programId && p.GymId == gymId)
                ?? throw new InvalidOperationException("Program not found.");

            _context.Programs.Remove(program);
            await _context.SaveChangesAsync();
        }

        public async Task<ProgramResponseDto> GetProgramById(Guid programId, Guid gymId)
        {
            var program = await _context.Programs
                .Include(p => p.Gym)
                .Include(p => p.Coach)
                .FirstOrDefaultAsync(p => p.ProgramId == programId && p.GymId == gymId)
                ?? throw new InvalidOperationException("Program not found.");

            return MapToResponse(program);
        }

        public async Task<IEnumerable<ProgramListResponseDto>> GetProgramsByGymId(Guid gymId)
        {
            return await _context.Programs
                .Where(p => p.GymId == gymId)
                .Include(p => p.Coach)
                .Select(p => new ProgramListResponseDto
                {
                    ProgramId = p.ProgramId,
                    ProgramType = p.ProgramType,
                    Title = p.Title,
                    CoachName = p.Coach.FullName,
                    CreatedAt = p.CreatedAt
                })
                .ToListAsync();
        }

        public async Task<ProgramResponseDto> UpdateProgram(Guid programId, Guid gymId, UpdateProgramRequestDto updateProgramDto)
        {
            var program = await _context.Programs
                .Include(p => p.Gym)
                .Include(p => p.Coach)
                .FirstOrDefaultAsync(p => p.ProgramId == programId && p.GymId == gymId)
                ?? throw new InvalidOperationException("Program not found.");

            if (updateProgramDto.ProgramType.HasValue)
                program.ProgramType = updateProgramDto.ProgramType.Value;

            if (!string.IsNullOrWhiteSpace(updateProgramDto.Title))
                program.Title = updateProgramDto.Title;

            if (updateProgramDto.Schema != null)
                program.Schema = updateProgramDto.Schema;

            program.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return MapToResponse(program);
        }

        // Helper mapping method
        private ProgramResponseDto MapToResponse(Models.Program program)
        {
            return new ProgramResponseDto
            {
                ProgramId = program.ProgramId,
                ProgramType = program.ProgramType,
                Title = program.Title,
                Schema = program.Schema,
                GymId = program.GymId,
                GymName = program.Gym?.GymName?? string.Empty,
                CoachId = program.CoachId,
                CoachName = program.Coach?.FullName ?? string.Empty,
                CreatedAt = program.CreatedAt,
                UpdatedAt = program.UpdatedAt
            };
        }
    }
}
