using GymManagementSystem.Data;
using GymManagementSystem.DTOs;
using GymManagementSystem.Models;
using GymManagementSystem.Shared;
using Microsoft.EntityFrameworkCore;

namespace GymManagementSystem.Services
{
    public interface ICoachService
    {
        Task<CoachResponseDto> RegisterCoach(CreateCoachRequestDto createCoachRequestDto, Guid ownerId , Guid gymId);
        Task<CoachResponseDto> UpdateCoach(UpdateCoachRequestDto updateCoachRequestDto, Guid userId, UserRole userRole);
        Task DeleteCoach(Guid coachId, Guid ownerId, Guid gymId);
        Task<CoachResponseDto> GetCoach(Guid coachId, Guid userId, UserRole userRole , Guid gymId);
        Task<IEnumerable<CoachListResponseDto>> GetCoaches(Guid ownerId);
    }

    public class CoachService : ICoachService
    {
        private readonly AppDbContext _context;
        private readonly IUserCreationService _userCreation;

        public CoachService(AppDbContext context, IUserCreationService userCreation)
        {
            _context = context;
            _userCreation = userCreation;
        }

        public async Task<CoachResponseDto> RegisterCoach(CreateCoachRequestDto createCoachRequestDto, Guid ownerId , Guid gymId)
        {
            ArgumentNullException.ThrowIfNull(createCoachRequestDto);

            var gym = await _context.Gyms.FirstOrDefaultAsync(g => g.GymId == gymId && g.OwnerId == ownerId)
                ?? throw new InvalidOperationException("Gym not found or you do not have permission to add a coach to this gym.");

            var coach = await _userCreation.CreateUserAsync<Coach>(
                email: createCoachRequestDto.Email,
                password: createCoachRequestDto.Password,
                fullName: createCoachRequestDto.FullName,
                phoneNumber: createCoachRequestDto.PhoneNumber,
                role: UserRole.Coach,
                configureSpecificProperties: c =>
                {
                    c.GymId = gymId;
                    c.gymId = gymId;
                    c.OwnerId = ownerId;
                    c.Salary = createCoachRequestDto.Salary;
                    c.Specialization = createCoachRequestDto.Specialization;
                    c.HireDate = DateTime.UtcNow;
                    c.WorkStartTime = createCoachRequestDto.WorkStartTime;
                    c.WorkEndTime = createCoachRequestDto.WorkEndTime;
                });

            return new CoachResponseDto
            {
                FullName = coach.FullName,
                UserId = coach.UserId,
                OwnerId = coach.OwnerId,
                Email = coach.Email,
                PhoneNumber = coach.PhoneNumber,
                Role = coach.Role,
                GymId = coach.GymId,
                CreatedAt = coach.CreatedAt,
                UpdatedAt = coach.UpdatedAt,
                Salary = coach.Salary,
                Specialization = coach.Specialization,
                HireDate = coach.HireDate,
                WorkStartTime = coach.WorkStartTime,
                WorkEndTime = coach.WorkEndTime
            };
        }

        public async Task<CoachResponseDto> UpdateCoach(UpdateCoachRequestDto updateCoachRequestDto, Guid userId, UserRole userRole)
        {
            ArgumentNullException.ThrowIfNull(updateCoachRequestDto);

            Coach coach;

            if (userRole == UserRole.Owner)
            {
                coach = await _context.Coaches
                    .FirstOrDefaultAsync(c => c.UserId == updateCoachRequestDto.UserId
                        && c.GymId == updateCoachRequestDto.GymId
                        && c.OwnerId == userId)
                    ?? throw new InvalidOperationException("Coach not found in the specified gym or you don't have permission.");

                coach.FullName = updateCoachRequestDto.FullName ?? coach.FullName;
                coach.Email = updateCoachRequestDto.Email ?? coach.Email;
                coach.PhoneNumber = updateCoachRequestDto.PhoneNumber ?? coach.PhoneNumber;
                coach.Salary = updateCoachRequestDto.Salary ?? coach.Salary;
                coach.Specialization = updateCoachRequestDto.Specialization ?? coach.Specialization;
                coach.WorkStartTime = updateCoachRequestDto.WorkStartTime ?? coach.WorkStartTime;
                coach.WorkEndTime = updateCoachRequestDto.WorkEndTime ?? coach.WorkEndTime;
            }
            else if (userRole == UserRole.Coach)
            {
                if (updateCoachRequestDto.UserId != userId)
                {
                    throw new UnauthorizedAccessException("You can only update your own profile.");
                }

                coach = await _context.Coaches
                    .FirstOrDefaultAsync(c => c.UserId == userId)
                    ?? throw new InvalidOperationException("Coach profile not found.");

                coach.FullName = updateCoachRequestDto.FullName ?? coach.FullName;
                coach.Email = updateCoachRequestDto.Email ?? coach.Email;
                coach.PhoneNumber = updateCoachRequestDto.PhoneNumber ?? coach.PhoneNumber;
            }
            else
            {
                throw new UnauthorizedAccessException("Only owners and coaches can update coach information.");
            }

            coach.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return new CoachResponseDto
            {
                FullName = coach.FullName,
                UserId = coach.UserId,
                OwnerId = coach.OwnerId,
                Email = coach.Email,
                PhoneNumber = coach.PhoneNumber,
                Role = coach.Role,
                GymId = coach.GymId,
                CreatedAt = coach.CreatedAt,
                UpdatedAt = coach.UpdatedAt,
                Salary = coach.Salary,
                Specialization = coach.Specialization,
                HireDate = coach.HireDate,
                WorkStartTime = coach.WorkStartTime,
                WorkEndTime = coach.WorkEndTime
            };
        }

        public async Task DeleteCoach(Guid coachId, Guid ownerId, Guid gymId)
        {
            var coach = await _context.Coaches
                .FirstOrDefaultAsync(c => c.UserId == coachId && c.GymId == gymId && c.OwnerId == ownerId)
                ?? throw new InvalidOperationException("Coach not found in the specified gym or you don't have permission.");

            _context.Coaches.Remove(coach);
            await _context.SaveChangesAsync();
        }

        public async Task<CoachResponseDto> GetCoach(Guid coachId, Guid userId, UserRole userRole , Guid gymId)
        {
            Coach coach;

            if (userRole == UserRole.Owner)
            {
                coach = await _context.Coaches
                    .FirstOrDefaultAsync(c => c.UserId == coachId && c.OwnerId == userId)
                    ?? throw new InvalidOperationException("Coach not found or you don't have permission to view this coach.");
            }
            else if (userRole == UserRole.Coach)
            {
                if (coachId != userId)
                {
                    throw new UnauthorizedAccessException("You can only view your own profile.");
                }

                coach = await _context.Coaches
                    .FirstOrDefaultAsync(c => c.UserId == userId && c.GymId == gymId)
                    ?? throw new InvalidOperationException("Coach profile not found.");
            }
            else
            {
                throw new UnauthorizedAccessException("Only owners and coaches can access coach information.");
            }

            return new CoachResponseDto
            {
                FullName = coach.FullName,
                UserId = coach.UserId,
                OwnerId = coach.OwnerId,
                Email = coach.Email,
                PhoneNumber = coach.PhoneNumber,
                Role = coach.Role,
                GymId = coach.GymId,
                CreatedAt = coach.CreatedAt,
                UpdatedAt = coach.UpdatedAt,
                Salary = coach.Salary,
                Specialization = coach.Specialization,
                HireDate = coach.HireDate,
                WorkStartTime = coach.WorkStartTime,
                WorkEndTime = coach.WorkEndTime
            };
        }

        public async Task<IEnumerable<CoachListResponseDto>> GetCoaches(Guid ownerId)
        {
            var coaches = await _context.Coaches
                .Where(c => c.OwnerId == ownerId)
                .Select(c => new CoachListResponseDto
                {
                    UserId = c.UserId,
                    FullName = c.FullName,
                    Email = c.Email,
                    Specialization = c.Specialization,
                    Salary = c.Salary,
                    WorkStartTime = c.WorkStartTime,
                    WorkEndTime = c.WorkEndTime
                })
                .ToListAsync();
            return coaches;
        }
    }
}