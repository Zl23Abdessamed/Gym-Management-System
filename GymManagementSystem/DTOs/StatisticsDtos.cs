namespace GymManagementSystem.DTOs
{
    public class OwnerStatsDto
    {
        public Guid GymId { get; set; }

        public decimal MoneyCollectedFromPayments { get; set; }
        public decimal MoneyCollectedFromSales { get; set; }
        public decimal TotalMoneyCollected => MoneyCollectedFromPayments + MoneyCollectedFromSales;

        public int CoachesCount { get; set; }
        public int MembersCount { get; set; }
        public int ProductsCount { get; set; }
        public int MachinesCount { get; set; }

        public List<CoachPreviewDto> TopCoaches { get; set; } = [];
        public List<MemberPreviewDto> TopMembers { get; set; } = [];

        public List<ProductPreviewDto> OutOfStockProducts { get; set; } = [];
    }

    public class CoachStatsDto
    {
        public Guid GymId { get; set; }
        public Guid CoachId { get; set; }

        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;

        public int ProgramsCount { get; set; }

        public List<ProgramPreviewDto> LatestPrograms { get; set; } = [];
    }

    public class MemberStatsDto
    {
        public Guid GymId { get; set; }
        public Guid MemberId { get; set; }

        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;

        public int SessionsDone { get; set; }
        public int? SessionsRemaining { get; set; }

        public List<PaymentPreviewDto> RecentPayments { get; set; } = [];
        public List<CoachPreviewDto> AvailableCoaches { get; set; } = [];
    }

    public class CoachPreviewDto
    {
        public Guid CoachId { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
    }

    public class MemberPreviewDto
    {
        public Guid MemberId { get; set; }
        public string FullName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
    }

    public class ProductPreviewDto
    {
        public Guid ProductId { get; set; }
        public string Name { get; set; } = string.Empty;
        public int Quantity { get; set; }
    }

    public class ProgramPreviewDto
    {
        public Guid ProgramId { get; set; }
        public string Title { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
    }

    public class PaymentPreviewDto
    {
        public Guid PaymentId { get; set; }
        public decimal Amount { get; set; }
        public DateTime PaymentDate { get; set; }
        public string Status { get; set; } = string.Empty;
        public string PaymentFor { get; set; } = string.Empty;
    }
}
