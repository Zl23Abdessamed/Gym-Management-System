using GymManagementSystem.Data;
using GymManagementSystem.DTOs;
using GymManagementSystem.Models;
using GymManagementSystem.Shared;
using Microsoft.EntityFrameworkCore;

namespace GymManagementSystem.Services
{

    public interface IMemberService
    {
        public Task<MemberResponseDto> CreateMember(CreateMemberRequestDto createMemberRequestDto , Guid userId);
        public Task<MemberResponseDto> UpdateMember(Guid userId, UserRole userRole, UpdateMemberRequestDto updateMemberRequestDto);
        public Task DeleteMember(Guid memberId, Guid ownerId);
        public Task<MemberResponseDto> GetMember(Guid memberId, Guid userId, Guid gymId, UserRole userRole);
        public Task<IEnumerable<MemberListResponseDto>> GetMembersByGymId(Guid gymId , Guid ownerId);
        //public Task<IEnumerable<MemberListResponseDto>> GetMembersByCoachId(Guid gymId , Guid coachId);


    }
    public class MemberService : IMemberService
    {
        private readonly AppDbContext _context;
        private readonly IUserCreationService _userCreation;

        public MemberService(AppDbContext context , IUserCreationService userCreation)
        {
            _context = context;
            _userCreation = userCreation;
        }

        public async Task<MemberResponseDto> CreateMember(CreateMemberRequestDto createMemberRequestDto , Guid userId)
        {
            ArgumentNullException.ThrowIfNull(createMemberRequestDto);
            var gym = await _context.Gyms.FirstOrDefaultAsync(g => g.GymId == createMemberRequestDto.GymId)
                ?? throw new InvalidOperationException("Gym not found or you do not have permission to add a coach to this gym.");

            var member = await _userCreation.CreateUserAsync<Member>(
        email: createMemberRequestDto.Email,
        password: createMemberRequestDto.Password,
        phoneNumber: createMemberRequestDto.PhoneNumber,
        fullName: createMemberRequestDto.FullName,
        role: UserRole.Member,
        configureSpecificProperties: m =>
        {
            m.GymId = createMemberRequestDto.GymId;
            m.MembershipType = createMemberRequestDto.MembershipType;
            m.MembershipStartDate = DateTime.SpecifyKind(createMemberRequestDto.MembershipStartDate, DateTimeKind.Utc);
            m.MembershipEndDate = DateTime.SpecifyKind(createMemberRequestDto.MembershipEndDate, DateTimeKind.Utc);
            m.SessionsRemaining = createMemberRequestDto.SessionsRemaining;
            m.Height = createMemberRequestDto.Height;
            m.Weight = createMemberRequestDto.Weight;
            m.OwnerId = userId;
        }
    );

            return new MemberResponseDto
            {
                UserId = member.UserId,
                FullName = member.FullName,
                Email = member.Email,
                PhoneNumber = member.PhoneNumber,
                Role = member.Role,
                GymId = member.GymId,
                MembershipType = member.MembershipType,
                MembershipStartDate = member.MembershipStartDate,
                MembershipEndDate = member.MembershipEndDate,
                SessionsRemaining = member.SessionsRemaining,
                Height = member.Height,
                Weight = member.Weight,
                CreatedAt = member.CreatedAt,
                UpdatedAt = member.UpdatedAt
            };
        }

        public async Task DeleteMember(Guid memberId , Guid ownerId)
        {
            var member = await  _context.Members.FirstOrDefaultAsync(m => m.UserId == memberId && m.OwnerId == ownerId)
                ?? throw new InvalidOperationException("Member not found or you do not have permission to delete this member.");

            _context.Members.Remove(member);
            await _context.SaveChangesAsync();
        }

        public async Task<MemberResponseDto> GetMember(Guid memberId , Guid userId , Guid gymId , UserRole userRole)
        {
            Member? member = null;

            if (userRole == UserRole.Owner)
            {
                member = await _context.Members.FirstOrDefaultAsync(m => m.UserId == memberId)
                ?? throw new InvalidOperationException("Member not found or you do not have permission to view this member.");
            }
            else if(userRole == UserRole.Member)
            {
                if (memberId != userId)
                {
                    throw new UnauthorizedAccessException("You can only view your own profile.");
                }
                member = await _context.Members.FirstOrDefaultAsync(m => m.UserId == userId && m.GymId == gymId);

            }
            else if(userRole == UserRole.Coach)
            {
                var coach = await _context.Coaches.FirstOrDefaultAsync(c => c.UserId == userId && c.GymId == gymId);
                if(coach == null)
                {
                    throw new UnauthorizedAccessException("You do not have permission to view this member.");
                }
                member = await _context.Members.FirstOrDefaultAsync(m => m.UserId == memberId && m.GymId == gymId);
            }

            return new MemberResponseDto
            {
                FullName = member.FullName,
                Email = member.Email,
                Height = member.Height,
                Weight = member.Weight,
                PhoneNumber = member.PhoneNumber,
                Role = member.Role,
                UserId = member.UserId,
                GymId = member.GymId,
                MembershipType = member.MembershipType,
                MembershipStartDate = member.MembershipStartDate,
                MembershipEndDate = member.MembershipEndDate,
                SessionsRemaining = member.SessionsRemaining,
                CreatedAt = member.CreatedAt,
                UpdatedAt = member.UpdatedAt
            };
        }

        public async Task<IEnumerable<MemberListResponseDto>> GetMembersByGymId(Guid gymId , Guid ownerId)
        {
            var members = await _context.Members.Where(m => m.GymId == gymId && m.OwnerId == ownerId).Select(p => new MemberListResponseDto
            {
                UserId = p.UserId,
                FullName = p.FullName,
                Email = p.Email,
                MembershipType = p.MembershipType,
                MembershipEndDate = p.MembershipEndDate,
                SessionsRemaining = p.SessionsRemaining,
            }).ToListAsync();

            return members;
        }

        public async Task<MemberResponseDto> UpdateMember(Guid userId, UserRole userRole, UpdateMemberRequestDto updateMemberRequestDto)
        {
            ArgumentNullException.ThrowIfNull(updateMemberRequestDto);
            
            Member? member = null;

            if (userRole == UserRole.Owner)
            {
                member = await _context.Members.FirstOrDefaultAsync(m => m.UserId == updateMemberRequestDto.UserId)
     ?? throw new InvalidOperationException("Member not found or you do not have permission to update this member.");
                member.FullName = updateMemberRequestDto.FullName ?? member.FullName;
                member.Email = updateMemberRequestDto.Email ?? member.Email;
                member.PhoneNumber = updateMemberRequestDto.PhoneNumber ?? member.PhoneNumber;
                member.MembershipType = updateMemberRequestDto.MembershipType ?? member.MembershipType;
                member.MembershipStartDate = updateMemberRequestDto.MembershipStartDate.HasValue
                    ? DateTime.SpecifyKind(updateMemberRequestDto.MembershipStartDate.Value, DateTimeKind.Utc)
                    : member.MembershipStartDate;
                member.MembershipEndDate = updateMemberRequestDto.MembershipEndDate.HasValue
                    ? DateTime.SpecifyKind(updateMemberRequestDto.MembershipEndDate.Value, DateTimeKind.Utc)
                    : member.MembershipEndDate;
                member.SessionsRemaining = updateMemberRequestDto.SessionsRemaining ?? member.SessionsRemaining;
                member.Height = updateMemberRequestDto.Height ?? member.Height;
                member.Weight = updateMemberRequestDto.Weight ?? member.Weight;
            }
            else if(userRole == UserRole.Member)
            {
                if (updateMemberRequestDto.UserId != userId)
                {
                    throw new UnauthorizedAccessException("You can only update your own profile.");
                }

                member = await _context.Members.FirstOrDefaultAsync(m => m.UserId == updateMemberRequestDto.UserId)
                ?? throw new InvalidOperationException("Member not found or you do not have permission to update this member.");
                
                member.FullName = updateMemberRequestDto.FullName ?? member.FullName;
                member.PhoneNumber = updateMemberRequestDto.PhoneNumber ?? member.PhoneNumber;
                member.Height = updateMemberRequestDto.Height ?? member.Height;
                member.Weight = updateMemberRequestDto.Weight ?? member.Weight;
            }
            else
            {
                throw new UnauthorizedAccessException("You do not have permission to update this member.");
            }
            member.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return new MemberResponseDto
            {
                UserId = member.UserId,
                FullName = member.FullName,
                Email = member.Email,
                PhoneNumber = member.PhoneNumber,
                Role = member.Role,
                GymId = member.GymId,
                MembershipType = member.MembershipType,
                MembershipStartDate = member.MembershipStartDate,
                MembershipEndDate = member.MembershipEndDate,
                SessionsRemaining = member.SessionsRemaining,
                Height = member.Height,
                Weight = member.Weight,
                CreatedAt = member.CreatedAt,
                UpdatedAt = member.UpdatedAt
            };
        }
    }
}
