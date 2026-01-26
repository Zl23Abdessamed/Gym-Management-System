using GymManagementSystem.Data;
using GymManagementSystem.DTOs;
using GymManagementSystem.Models;
using GymManagementSystem.Services;
using GymManagementSystem.Shared;
using Microsoft.AspNetCore.Identity;
using Microsoft.EntityFrameworkCore;
using static GymManagementSystem.Helpers.JwtHelper;

namespace GymManagementSystem.Services
{
    public interface IAuthService
    {
        Task<RegisterResponseDto> Register(RegisterRequestDto registerRequestDto);
        Task<AuthResponseDto> Login(LoginRequestDto loginRequestDto);
    }

    public class AuthService : IAuthService
    {
        private readonly AppDbContext _context;
        private readonly JwtSettings _jwtSettings;
        private readonly IUserCreationService _userCreationService; 

        public AuthService(
            AppDbContext context,
            JwtSettings jwtSettings,
            IUserCreationService userCreationService)
        {
            _context = context;
            _jwtSettings = jwtSettings;
            _userCreationService = userCreationService;
        }

        public async Task<RegisterResponseDto> Register(RegisterRequestDto dto)
        {
            // 1. Create owner WITHOUT gymId
            var owner = await _userCreationService.CreateUserAsync<User>(
                email: dto.Email,
                password: dto.Password,
                fullName: dto.FullName,
                phoneNumber: dto.PhoneNumber,
                role: UserRole.Owner,
                configureSpecificProperties: u =>
                {
                    u.gymId = null;  
                }
            );

            // 2. Create gym with OwnerId
            var gym = new Gym
            {
                GymId = Guid.NewGuid(),
                GymName = dto.GymName!,
                Address = dto.GymAddress!,
                Email = dto.GymEmail!,
                PhoneNumber = dto.GymPhoneNumber!,
                OwnerId = owner.UserId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };
            _context.Gyms.Add(gym);
            await _context.SaveChangesAsync();

            // 3. Update owner with gymId
            owner.gymId = gym.GymId;
            _context.Users.Update(owner);
            await _context.SaveChangesAsync();

            return new RegisterResponseDto
            {
                UserId = owner.UserId,
                FullName = owner.FullName,
                Email = owner.Email,
                Role = owner.Role,
                PhoneNumber = owner.PhoneNumber,
                GymId = gym.GymId,
                GymName = gym.GymName,
                Address = gym.Address
            };
        }

        public async Task<AuthResponseDto> Login(LoginRequestDto loginRequestDto)
        {
            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == loginRequestDto.Email)
                       ?? throw new Exception("Invalid email");

            var passwordHasher = new PasswordHasher<User>();
            var result = passwordHasher.VerifyHashedPassword(user, user.PasswordHash, loginRequestDto.Password);

            if (result == PasswordVerificationResult.Failed)
                throw new Exception("Invalid password");

            string token = GenerateToken(user.UserId.ToString(), user.Role.ToString(), _jwtSettings);

            return new AuthResponseDto
            {
                Token = token,
                User = new UserResponseDto
                {
                    UserId = user.UserId,
                    FullName = user.FullName,
                    Email = user.Email,
                    Role = user.Role,
                    PhoneNumber = user.PhoneNumber,
                    CreatedAt = user.CreatedAt,
                    UpdatedAt = user.UpdatedAt
                },
                ExpiresAt = DateTime.UtcNow.AddDays(7)
            };
        }
    }
}