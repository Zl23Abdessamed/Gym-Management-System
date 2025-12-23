using GymManagementSystem.Data;
using GymManagementSystem.Shared;
using Microsoft.EntityFrameworkCore;

namespace GymManagementSystem.Helpers
{
    public static class AuthorizationHelper
    {
        public static async Task<bool> VerifyGymMembership(
            AppDbContext context,
            Guid userId,
            UserRole userRole,
            Guid targetGymId)
        {
            try
            {
                Guid? userGymId = null;

                switch (userRole)
                {
                    case UserRole.Owner:
                        var gym = await context.Gyms
                            .FirstOrDefaultAsync(g => g.GymId == targetGymId && g.OwnerId == userId);
                        if (gym != null)
                        {
                            userGymId = gym.GymId;
                        }
                        break;

                    case UserRole.Coach:
                        var coach = await context.Coaches
                            .FirstOrDefaultAsync(c => c.UserId == userId);
                        userGymId = coach?.GymId;
                        break;

                    case UserRole.Member:
                        var member = await context.Members
                            .FirstOrDefaultAsync(m => m.UserId == userId);
                        userGymId = member?.GymId;
                        break;

                    default:
                        return false;
                }

                return userGymId.HasValue && userGymId.Value == targetGymId;
            }
            catch
            {
                return false;
            }
        }

        public static async Task<bool> VerifyPowerHierarchy(
            AppDbContext context,
            Guid requestingUserId,
            UserRole requestingUserRole,
            Guid targetUserId,
            bool allowSelfOperation = true)
        {
            try
            {
                if (requestingUserId == targetUserId)
                {
                    return allowSelfOperation;
                }

                var targetUser = await context.Users
                    .FirstOrDefaultAsync(u => u.UserId == targetUserId);

                if (targetUser == null)
                {
                    return false;
                }

                UserRole targetUserRole = targetUser.Role;

                switch (requestingUserRole)
                {
                    case UserRole.Owner:
                        return targetUserRole == UserRole.Coach ||
                               targetUserRole == UserRole.Member ||
                               targetUserRole == UserRole.Owner; // Owner can manage their own profile

                    case UserRole.Coach:
                        if (requestingUserId == targetUserId)
                        {
                            return allowSelfOperation;
                        }
                        return targetUserRole == UserRole.Member;

                    case UserRole.Member:
                        return requestingUserId == targetUserId && allowSelfOperation;

                    default:
                        return false;
                }
            }
            catch
            {
                return false;
            }
        }

        public static async Task<bool> VerifyFullAuthorization(
            AppDbContext context,
            Guid requestingUserId,
            UserRole requestingUserRole,
            Guid targetUserId,
            Guid targetGymId,
            bool allowSelfOperation = true)
        {
            var gymCheck = await VerifyGymMembership(context, requestingUserId, requestingUserRole, targetGymId);
            if (!gymCheck)
            {
                return false;
            }

            var powerCheck = await VerifyPowerHierarchy(context, requestingUserId, requestingUserRole, targetUserId, allowSelfOperation);
            if (!powerCheck)
            {
                return false;
            }

            return true;
        }

        public static async Task<bool> VerifyGymOwnership(
            AppDbContext context,
            Guid userId,
            Guid gymId)
        {
            try
            {
                var gym = await context.Gyms
                    .FirstOrDefaultAsync(g => g.GymId == gymId && g.OwnerId == userId);

                return gym != null;
            }
            catch
            {
                return false;
            }
        }

        public static async Task<Guid?> GetUserGymId(
            AppDbContext context,
            Guid userId,
            UserRole userRole)
        {
            try
            {
                switch (userRole)
                {
                    case UserRole.Owner:
                        var gym = await context.Gyms
                            .Where(g => g.OwnerId == userId)
                            .Select(g => g.GymId)
                            .FirstOrDefaultAsync();
                        return gym != Guid.Empty ? gym : null;

                    case UserRole.Coach:
                        var coach = await context.Coaches
                            .Where(c => c.UserId == userId)
                            .Select(c => c.GymId)
                            .FirstOrDefaultAsync();
                        return coach != Guid.Empty ? coach : null;

                    case UserRole.Member:
                        var member = await context.Members
                            .Where(m => m.UserId == userId)
                            .Select(m => m.GymId)
                            .FirstOrDefaultAsync();
                        return member != Guid.Empty ? member : null;

                    default:
                        return null;
                }
            }
            catch
            {
                return null;
            }
        }
    }
}