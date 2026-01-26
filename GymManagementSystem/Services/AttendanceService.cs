using GymManagementSystem.Data;
using GymManagementSystem.DTOs;
using GymManagementSystem.Models;
using Microsoft.EntityFrameworkCore;

namespace GymManagementSystem.Services
{
    public interface IAttendanceService
    {
        Task<SessionAttendanceResponseDto?> GetAttendanceByIdAsync(Guid attendanceId);
        Task<IEnumerable<SessionAttendanceListResponseDto>> GetMemberAttendanceAsync(Guid gymId, Guid memberId);
        Task<IEnumerable<SessionAttendanceListResponseDto>> GetMembersAttendanceAsync(Guid gymId, Guid ownerId);
        Task<IEnumerable<NonCheckedOutAttendanceResponseDto>> GetNonCheckedOutAttendancesAsync(Guid gymId, Guid ownerId);
        Task<SessionAttendanceResponseDto?> UpdateAttendanceAsync(Guid attendanceId, UpdateSessionAttendanceRequestDto updateAttendanceRequestDto);
        Task<bool> DeleteAttendanceAsync(Guid attendanceId);
        Task<SessionAttendanceResponseDto> CheckInAsync(Guid gymId, CheckInRequestDto createAttendanceRequestDto);
        Task<SessionAttendanceResponseDto?> CheckOutAsync(Guid gymId, CheckOutRequestDto createAttendanceRequestDto);
    }

    public class AttendanceService : IAttendanceService
    {
        private readonly AppDbContext _db;

        public AttendanceService(AppDbContext db)
        {
            _db = db;
        }

        public async Task<SessionAttendanceResponseDto?> GetAttendanceByIdAsync(Guid attendanceId)
        {
            return await _db.SessionAttendances
                .Include(a => a.Member)
                .Where(a => a.AttendanceId == attendanceId)
                .Select(a => new SessionAttendanceResponseDto
                {
                    AttendanceId = a.AttendanceId,
                    MemberId = a.MemberId,
                    MemberName = a.Member.FullName,
                    AttendanceDate = a.AttendanceDate,
                    CheckInTime = a.CheckInTime,
                    CheckOutTime = a.CheckOutTime,
                    SessionDeducted = a.SessionDeducted,
                    Notes = a.Notes
                })
                .FirstOrDefaultAsync();
        }

        public async Task<IEnumerable<SessionAttendanceListResponseDto>> GetMemberAttendanceAsync(Guid gymId, Guid memberId)
        {
            return await _db.SessionAttendances
                .Include(a => a.Member)
                .Where(a => a.MemberId == memberId && a.Member.GymId == gymId)
                .OrderByDescending(a => a.AttendanceDate)
                .Select(a => new SessionAttendanceListResponseDto
                {
                    AttendanceId = a.AttendanceId,
                    MemberName = a.Member.FullName,
                    AttendanceDate = a.AttendanceDate,
                    CheckInTime = a.CheckInTime,
                    CheckOutTime = a.CheckOutTime,
                    SessionDeducted = a.SessionDeducted
                })
                .ToListAsync();
        }

        public async Task<SessionAttendanceResponseDto?> UpdateAttendanceAsync(Guid attendanceId, UpdateSessionAttendanceRequestDto updateAttendanceRequestDto)
        {
            var attendance = await _db.SessionAttendances
                .Include(a => a.Member)
                .FirstOrDefaultAsync(a => a.AttendanceId == attendanceId);

            if (attendance == null) return null;

            if (updateAttendanceRequestDto.AttendanceDate.HasValue)
                attendance.AttendanceDate = updateAttendanceRequestDto.AttendanceDate.Value;

            if (updateAttendanceRequestDto.CheckInTime.HasValue)
                attendance.CheckInTime = DateTime.SpecifyKind(updateAttendanceRequestDto.CheckInTime.Value, DateTimeKind.Utc);


            if (updateAttendanceRequestDto.CheckOutTime.HasValue)
                attendance.CheckOutTime = DateTime.SpecifyKind(updateAttendanceRequestDto.CheckOutTime.Value , DateTimeKind.Utc);

            if (updateAttendanceRequestDto.SessionDeducted.HasValue)
                attendance.SessionDeducted = updateAttendanceRequestDto.SessionDeducted.Value;

            if (updateAttendanceRequestDto.Notes != null)
                attendance.Notes = updateAttendanceRequestDto.Notes;

            await _db.SaveChangesAsync();

            return new SessionAttendanceResponseDto
            {
                AttendanceId = attendance.AttendanceId,
                MemberId = attendance.MemberId,
                MemberName = attendance.Member.FullName,
                AttendanceDate = attendance.AttendanceDate,
                CheckInTime = attendance.CheckInTime,
                CheckOutTime = attendance.CheckOutTime,
                SessionDeducted = attendance.SessionDeducted,
                Notes = attendance.Notes
            };
        }

        public async Task<bool> DeleteAttendanceAsync(Guid attendanceId)
        {
            var attendance = await _db.SessionAttendances.FindAsync(attendanceId);
            if (attendance == null) return false;

            _db.SessionAttendances.Remove(attendance);
            await _db.SaveChangesAsync();
            return true;
        }

        public async Task<SessionAttendanceResponseDto> CheckInAsync(Guid gymId, CheckInRequestDto createAttendanceRequestDto)
        {
            var member = await _db.Members
                .FirstOrDefaultAsync(m => m.UserId == createAttendanceRequestDto.MemberId && m.GymId == gymId);

            if (member == null)
                throw new InvalidOperationException("Member not found in this gym.");

            var attendance = new SessionAttendance
            {
                AttendanceId = Guid.NewGuid(),
                MemberId = createAttendanceRequestDto.MemberId,
                AttendanceDate = DateTime.UtcNow.Date,
                CheckInTime = DateTime.SpecifyKind(createAttendanceRequestDto.CheckInTime ?? DateTime.Now, DateTimeKind.Utc),
                CheckOutTime = null,
                SessionDeducted = true,
                Notes = "",
            };

            _db.SessionAttendances.Add(attendance);
            await _db.SaveChangesAsync();

            return new SessionAttendanceResponseDto
            {
                AttendanceId = attendance.AttendanceId,
                MemberId = attendance.MemberId,
                MemberName = member.FullName,
                AttendanceDate = attendance.AttendanceDate,
                CheckInTime = attendance.CheckInTime,
                CheckOutTime = null,
                SessionDeducted = attendance.SessionDeducted,
                Notes = attendance.Notes
            };
        }

        public async Task<SessionAttendanceResponseDto?> CheckOutAsync(Guid gymId, CheckOutRequestDto createAttendanceRequestDto)
        {
            var attendance = await _db.SessionAttendances
                .Include(a => a.Member)
                .FirstOrDefaultAsync(a => a.AttendanceId == createAttendanceRequestDto.AttendanceId && a.Member.GymId == gymId);

            if (attendance == null) return null;

            attendance.CheckOutTime = DateTime.SpecifyKind(createAttendanceRequestDto.CheckOutTime ?? DateTime.Now, DateTimeKind.Utc);
            var member = await _db.Members.FindAsync(attendance.MemberId) ?? throw new InvalidOperationException("Member not found in this gym.");
            member.SessionsRemaining = member.SessionsRemaining - 1;

            await _db.SaveChangesAsync();

            return new SessionAttendanceResponseDto
            {
                AttendanceId = attendance.AttendanceId,
                MemberId = attendance.MemberId,
                MemberName = attendance.Member.FullName,
                AttendanceDate = attendance.AttendanceDate,
                CheckInTime = attendance.CheckInTime,
                CheckOutTime = attendance.CheckOutTime,
                SessionDeducted = attendance.SessionDeducted,
                Notes = attendance.Notes
            };
        }

        public async Task<IEnumerable<SessionAttendanceListResponseDto>> GetMembersAttendanceAsync(Guid gymId, Guid ownerId)
        {
            var attendances = await _db.SessionAttendances
                .Include(a => a.Member)
                .Where(a => a.Member.GymId == gymId && a.Member.OwnerId == ownerId)
                .OrderByDescending(a => a.AttendanceDate)
                .Select(a => new SessionAttendanceListResponseDto
                {
                    AttendanceId = a.AttendanceId,
                    MemberName = a.Member.FullName,
                    AttendanceDate = a.AttendanceDate,
                    CheckInTime = a.CheckInTime,
                    CheckOutTime = a.CheckOutTime,
                    SessionDeducted = a.SessionDeducted
                })
                .ToListAsync();

            return attendances;
        }

        public async Task<IEnumerable<NonCheckedOutAttendanceResponseDto>> GetNonCheckedOutAttendancesAsync(Guid gymId, Guid ownerId)
        {
            return await _db.SessionAttendances
                .Include(a => a.Member)
                .Where(a => a.Member.GymId == gymId && a.Member.OwnerId == ownerId && a.CheckOutTime == null)
                .OrderByDescending(a => a.AttendanceDate)
                .ThenByDescending(a => a.CheckInTime)
                .Select(a => new NonCheckedOutAttendanceResponseDto
                {
                    AttendanceId = a.AttendanceId,
                    MemberId = a.MemberId,
                    MemberName = a.Member.FullName,
                    AttendanceDate = a.AttendanceDate,
                    CheckInTime = a.CheckInTime
                })
                .ToListAsync();
        }
    }
}
