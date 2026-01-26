using GymManagementSystem.Shared;
using System.ComponentModel.DataAnnotations;

namespace GymManagementSystem.DTOs
{
    public class LoginRequestDto
    {
        [Required, EmailAddress]
        public string Email { get; set; }

        [Required]
        public string Password { get; set; }
    }

    public class RegisterRequestDto
    {
        [Required, MaxLength(100)]
        public string FullName { get; set; }

        [Required, MaxLength(100), EmailAddress]
        public string Email { get; set; }

        [Required, MinLength(6)]
        public string Password { get; set; }

        [MaxLength(20), Phone]
        public string? PhoneNumber { get; set; }

        [Required]
        public string? GymName { get; set; }
        public string? GymAddress { get; set; }
        public string? GymEmail { get; set; }
        public string? GymPhoneNumber { get; set; }

    }

    public class RegisterResponseDto {
        public Guid UserId { get; set; }
        public string FullName { get; set; }
        public string Email { get; set; }
        public string? PhoneNumber { get; set; }
        public UserRole Role { get; set; }
        public Guid GymId { get; set; }
        public string GymName { get; set; }
        public string Address { get; set; }

    }

    public class AuthResponseDto
    {
        public string Token { get; set; }
        public UserResponseDto User { get; set; }
        public DateTime ExpiresAt { get; set; }
    }

    //public class RefreshTokenRequestDto
    //{
    //    [Required]
    //    public string RefreshToken { get; set; }
    //}

    //public class RefreshTokenResponseDto
    //{
    //    public string Token { get; set; }
    //    public string RefreshToken { get; set; }
    //    public DateTime ExpiresAt { get; set; }
    //}

    public class ForgotPasswordRequestDto
    {
        [Required, EmailAddress]
        public string Email { get; set; }
    }

    public class ResetPasswordRequestDto
    {
        [Required]
        public string Token { get; set; }

        [Required, EmailAddress]
        public string Email { get; set; }

        [Required, MinLength(6)]
        public string NewPassword { get; set; }
    }
}