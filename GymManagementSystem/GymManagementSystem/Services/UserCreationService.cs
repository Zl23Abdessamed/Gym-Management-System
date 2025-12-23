using GymManagementSystem.Data;
using GymManagementSystem.Models;
using GymManagementSystem.Shared;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;

namespace GymManagementSystem.Services
{
    public interface IUserCreationService
    {
        Task<TUser> CreateUserAsync<TUser>(
            string email,
            string password,
            string fullName,
            string? phoneNumber,
            UserRole role,
            Action<TUser> configureSpecificProperties
        ) where TUser : User, new();
    }

    public class UserCreationService : IUserCreationService
    {
        private readonly AppDbContext _context;
        private readonly PasswordHasher<User> _passwordHasher;

        public UserCreationService(AppDbContext context)
        {
            _context = context;
            _passwordHasher = new PasswordHasher<User>();
        }

        public async Task<TUser> CreateUserAsync<TUser>(
            string email,
            string password,
            string fullName,
            string? phoneNumber,
            UserRole role,
            Action<TUser> configureSpecificProperties) where TUser : User, new()
        {
            if (await _context.Users.AnyAsync(u => u.Email == email))
                throw new InvalidOperationException("Email already in use");

            var user = new TUser
            {
                UserId = Guid.NewGuid(),
                Email = email,
                FullName = fullName,
                PhoneNumber = phoneNumber,
                Role = role,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            configureSpecificProperties(user);

            user.PasswordHash = _passwordHasher.HashPassword(user, password);

            _context.Users.Add(user);
            await _context.SaveChangesAsync();

            return user;
        }
    }
}
