using GymManagementSystem.Data;
using GymManagementSystem.DTOs;
using GymManagementSystem.Shared;
using Microsoft.EntityFrameworkCore;

namespace GymManagementSystem.Services
{
    public interface IStatisticsService
    {
        Task<OwnerStatsDto> GetOwnerStatsAsync(Guid ownerId, Guid gymId);
        Task<CoachStatsDto> GetCoachStatsAsync(Guid coachId, Guid gymId);
        Task<MemberStatsDto> GetMemberStatsAsync(Guid memberId, Guid gymId);
    }

    public class StatisticsService : IStatisticsService
    {
        private readonly AppDbContext _db;

        public StatisticsService(AppDbContext db)
        {
            _db = db;
        }

        public async Task<OwnerStatsDto> GetOwnerStatsAsync(Guid ownerId, Guid gymId)
        {
            var gymExists = await _db.Gyms.AnyAsync(g => g.GymId == gymId && g.OwnerId == ownerId);
            if (!gymExists)
                throw new UnauthorizedAccessException("Gym not found or you do not have permission.");

            var paymentsMoney = await _db.Payments
                .Where(p => p.Member.GymId == gymId && p.Member.OwnerId == ownerId)
                .SumAsync(p => (decimal?)p.Amount) ?? 0m;

            var salesMoney = await _db.SalesTransactions
                .Where(s => s.Product.GymId == gymId)
                .SumAsync(s => (decimal?)s.TotalPrice) ?? 0m;

            var coachesCount = await _db.Coaches.CountAsync(c => c.GymId == gymId && c.OwnerId == ownerId);
            var membersCount = await _db.Members.CountAsync(m => m.GymId == gymId && m.OwnerId == ownerId);
            var productsCount = await _db.Products.CountAsync(p => p.GymId == gymId);
            var machinesCount = await _db.Machines.CountAsync(m => m.GymId == gymId);

            var topCoaches = await _db.Coaches
                .Where(c => c.GymId == gymId && c.OwnerId == ownerId)
                .OrderByDescending(c => c.CreatedAt)
                .Take(5)
                .Select(c => new CoachPreviewDto
                {
                    CoachId = c.UserId,
                    FullName = c.FullName,
                    Email = c.Email
                })
                .ToListAsync();

            var topMembers = await _db.Members
                .Where(m => m.GymId == gymId && m.OwnerId == ownerId)
                .OrderByDescending(m => m.CreatedAt)
                .Take(5)
                .Select(m => new MemberPreviewDto
                {
                    MemberId = m.UserId,
                    FullName = m.FullName,
                    Email = m.Email
                })
                .ToListAsync();

            var outOfStock = await _db.Products
                .Where(p => p.GymId == gymId && p.Quantity <= 0)
                .OrderBy(p => p.Name)
                .Select(p => new ProductPreviewDto
                {
                    ProductId = p.ProductId,
                    Name = p.Name,
                    Quantity = p.Quantity
                })
                .ToListAsync();

            return new OwnerStatsDto
            {
                GymId = gymId,
                MoneyCollectedFromPayments = paymentsMoney,
                MoneyCollectedFromSales = salesMoney,
                CoachesCount = coachesCount,
                MembersCount = membersCount,
                ProductsCount = productsCount,
                MachinesCount = machinesCount,
                TopCoaches = topCoaches,
                TopMembers = topMembers,
                OutOfStockProducts = outOfStock
            };
        }

        public async Task<CoachStatsDto> GetCoachStatsAsync(Guid coachId, Guid gymId)
        {
            var coach = await _db.Coaches.FirstOrDefaultAsync(c => c.UserId == coachId && c.GymId == gymId);
            if (coach == null)
                throw new UnauthorizedAccessException("Coach not found in this gym.");

            var programsCount = await _db.Programs.CountAsync(p => p.GymId == gymId && p.CoachId == coachId);

            var latestPrograms = await _db.Programs
                .Where(p => p.GymId == gymId && p.CoachId == coachId)
                .OrderByDescending(p => p.CreatedAt)
                .Take(5)
                .Select(p => new ProgramPreviewDto
                {
                    ProgramId = p.ProgramId,
                    Title = p.Title,
                    CreatedAt = p.CreatedAt
                })
                .ToListAsync();

            return new CoachStatsDto
            {
                GymId = gymId,
                CoachId = coachId,
                FullName = coach.FullName,
                Email = coach.Email,
                ProgramsCount = programsCount,
                LatestPrograms = latestPrograms
            };
        }

        public async Task<MemberStatsDto> GetMemberStatsAsync(Guid memberId, Guid gymId)
        {
            var member = await _db.Members.FirstOrDefaultAsync(m => m.UserId == memberId && m.GymId == gymId);
            if (member == null)
                throw new UnauthorizedAccessException("Member not found in this gym.");

            var sessionsDone = await _db.SessionAttendances
                .CountAsync(a => a.MemberId == memberId && a.Member.GymId == gymId);

            var recentPayments = await _db.Payments
                .Where(p => p.MemberId == memberId)
                .OrderByDescending(p => p.PaymentDate)
                .Take(5)
                .Select(p => new PaymentPreviewDto
                {
                    PaymentId = p.PaymentId,
                    Amount = p.Amount,
                    PaymentDate = p.PaymentDate,
                    Status = p.Status.ToString(),
                    PaymentFor = p.PaymentFor.ToString()
                })
                .ToListAsync();

            var coaches = await _db.Coaches
                .Where(c => c.GymId == gymId)
                .OrderByDescending(c => c.CreatedAt)
                .Take(5)
                .Select(c => new CoachPreviewDto
                {
                    CoachId = c.UserId,
                    FullName = c.FullName,
                    Email = c.Email
                })
                .ToListAsync();

            return new MemberStatsDto
            {
                GymId = gymId,
                MemberId = memberId,
                FullName = member.FullName,
                Email = member.Email,
                SessionsDone = sessionsDone,
                SessionsRemaining = member.SessionsRemaining,
                RecentPayments = recentPayments,
                AvailableCoaches = coaches
            };
        }
    }
}
