using GymManagementSystem.Data;
using GymManagementSystem.DTOs;
using GymManagementSystem.Models;
using Microsoft.EntityFrameworkCore;

namespace GymManagementSystem.Services
{
    public interface IPaymentService
    {
        Task<PaymentResponseDto> CreatePayment(CreatePaymentRequestDto createPaymentRequestDto);
        Task<PaymentResponseDto> GetPaymentById(Guid paymentId, Guid memberId);
        Task<IEnumerable<PaymentListResponseDto>> GetPaymentsByMemberId(Guid memberId);
        Task<IEnumerable<PaymentListResponseDto>> GetPaymentsByGymId(Guid ownerId);
        Task<PaymentResponseDto> UpdatePayment(Guid paymentId, Guid memberId, UpdatePaymentRequestDto updatePaymentRequestDto);
        Task DeletePayment(Guid paymentId, Guid memberId);
    }

    public class PaymentService : IPaymentService
    {
        private readonly AppDbContext _context;

        public PaymentService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<PaymentResponseDto> CreatePayment(CreatePaymentRequestDto createPaymentRequestDto)
        {
            ArgumentNullException.ThrowIfNull(createPaymentRequestDto);

            var member = await _context.Members.FirstOrDefaultAsync(m => m.UserId == createPaymentRequestDto.MemberId)
                ?? throw new InvalidOperationException("Member not found.");

            var payment = new Payment
            {
                MemberId = createPaymentRequestDto.MemberId,
                Amount = createPaymentRequestDto.Amount,
                PaymentDate = DateTime.SpecifyKind(
        createPaymentRequestDto.PaymentDate,
        DateTimeKind.Utc
    ),
                PaymentMethod = createPaymentRequestDto.PaymentMethod,
                PaymentFor = createPaymentRequestDto.PaymentFor,
                Status = createPaymentRequestDto.Status,
                Notes = createPaymentRequestDto.Notes
            };

            _context.Payments.Add(payment);
            await _context.SaveChangesAsync();

            return new PaymentResponseDto
            {
                PaymentId = payment.PaymentId,
                MemberId = payment.MemberId,
                MemberName = member.FullName,
                Amount = payment.Amount,
                PaymentDate = payment.PaymentDate,
                PaymentMethod = payment.PaymentMethod,
                PaymentFor = payment.PaymentFor,
                Status = payment.Status,
                Notes = payment.Notes
            };
        }

        public async Task DeletePayment(Guid paymentId, Guid memberId)
        {
            var payment = await _context.Payments.FirstOrDefaultAsync(p => p.PaymentId == paymentId && p.MemberId == memberId)
                ?? throw new InvalidOperationException("Payment not found.");

            _context.Payments.Remove(payment);
            await _context.SaveChangesAsync();
        }

        public async Task<PaymentResponseDto> GetPaymentById(Guid paymentId, Guid memberId)
        {
            var payment = await _context.Payments
                .Include(p => p.Member)
                .FirstOrDefaultAsync(p => p.PaymentId == paymentId && p.MemberId == memberId)
                ?? throw new InvalidOperationException("Payment not found.");

            return new PaymentResponseDto
            {
                PaymentId = payment.PaymentId,
                MemberId = payment.MemberId,
                MemberName = payment.Member.FullName,
                Amount = payment.Amount,
                PaymentDate = payment.PaymentDate,
                PaymentMethod = payment.PaymentMethod,
                PaymentFor = payment.PaymentFor,
                Status = payment.Status,
                Notes = payment.Notes
            };
        }

        public async Task<IEnumerable<PaymentListResponseDto>> GetPaymentsByMemberId(Guid memberId)
        {
            var payments = await _context.Payments
                .Include(p => p.Member)
                .Where(p => p.MemberId == memberId)
                .Select(p => new PaymentListResponseDto
                {
                    PaymentId = p.PaymentId,
                    MemberId = p.MemberId,
                    MemberName = p.Member.FullName,
                    Amount = p.Amount,
                    PaymentDate = p.PaymentDate,
                    PaymentFor = p.PaymentFor,
                    Status = p.Status
                }).ToListAsync();

            return payments;
        }

        public async Task<IEnumerable<PaymentListResponseDto>> GetPaymentsByGymId(Guid ownerId)
        {
            var payments = await _context.Payments
                .Include(p => p.Member)
                .Where(p => p.Member.OwnerId == ownerId)
                .Select(p => new PaymentListResponseDto
                {
                    PaymentId = p.PaymentId,
                    MemberId = p.MemberId,
                    MemberName = p.Member.FullName,
                    Amount = p.Amount,
                    PaymentDate = p.PaymentDate,
                    PaymentFor = p.PaymentFor,
                    Status = p.Status
                })
                .ToListAsync();

            return payments;
        }

        public async Task<PaymentResponseDto> UpdatePayment(Guid paymentId, Guid memberId, UpdatePaymentRequestDto updatePaymentRequestDto)
        {
            var payment = await _context.Payments
                .Include(p => p.Member)
                .FirstOrDefaultAsync(p => p.PaymentId == paymentId && p.MemberId == memberId)
                ?? throw new InvalidOperationException("Payment not found.");

            if (updatePaymentRequestDto.Amount.HasValue)
                payment.Amount = updatePaymentRequestDto.Amount.Value;

            if (updatePaymentRequestDto.PaymentDate.HasValue)
                payment.PaymentDate = DateTime.SpecifyKind(updatePaymentRequestDto.PaymentDate.Value , DateTimeKind.Utc);

            if (updatePaymentRequestDto.PaymentMethod != null)
                payment.PaymentMethod = updatePaymentRequestDto.PaymentMethod;

            if (updatePaymentRequestDto.PaymentFor != null)
                payment.PaymentFor = (Shared.PaymentFor)updatePaymentRequestDto.PaymentFor;

            if (updatePaymentRequestDto.Status.HasValue)
                payment.Status = updatePaymentRequestDto.Status.Value;

            if (updatePaymentRequestDto.Notes != null)
                payment.Notes = updatePaymentRequestDto.Notes;

            _context.Payments.Update(payment);
            await _context.SaveChangesAsync();

            return new PaymentResponseDto
            {
                PaymentId = payment.PaymentId,
                MemberId = payment.MemberId,
                MemberName = payment.Member.FullName,
                Amount = payment.Amount,
                PaymentDate = payment.PaymentDate,
                PaymentMethod = payment.PaymentMethod,
                PaymentFor = payment.PaymentFor,
                Status = payment.Status,
                Notes = payment.Notes
            };
        }
    }
}