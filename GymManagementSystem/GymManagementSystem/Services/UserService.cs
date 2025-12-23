using GymManagementSystem.Data;
using GymManagementSystem.DTOs;
using Microsoft.EntityFrameworkCore;

namespace GymManagementSystem.Services
{
    public interface IUserService
    {
        public Task<UserResponseDto> GetCurrentUser(Guid userId);
    }
    public class UserService : IUserService
    {
        private readonly AppDbContext _context;

        public UserService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<UserResponseDto> GetCurrentUser(Guid userId)
        {
            Guid? gymId = null;

            var user = await _context.Users
                .FirstOrDefaultAsync(u => u.UserId == userId)
                ?? throw new InvalidOperationException("User Not Found");

            if (user.Role == Shared.UserRole.Member)
            {
                var member = await _context.Members
                    .FirstOrDefaultAsync(m => m.UserId == userId)
                    ?? throw new InvalidOperationException("Member Not Found");

                gymId = member.GymId;
            }

            return new UserResponseDto
            {
                UserId = user.UserId,
                Email = user.Email,
                FullName = user.FullName,
                PhoneNumber = user.PhoneNumber,
                Role = user.Role,
                gymId = user.gymId ?? gymId
            };
        }

    }
}
