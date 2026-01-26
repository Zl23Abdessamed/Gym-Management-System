using GymManagementSystem.Data;
using GymManagementSystem.DTOs;
using GymManagementSystem.Models;
using Microsoft.EntityFrameworkCore;

namespace GymManagementSystem.Services
{
    public interface IMachineService
    {
        Task<CreateMachineRequestDto> CreateMachineAsync(CreateMachineRequestDto createMachineRequestDto, Guid gymId);
        Task<IEnumerable<MachineResponseDto>> GetMachinesByGymIdAsync(Guid gymId, Guid userId);
        Task<MachineResponseDto> GetMachineById(Guid machineId, Guid gymId, Guid userId);
        Task<MachineResponseDto> UpdateMachineAsync(UpdateMachineRequestDto updateMachineRequestDto,  Guid machineId, Guid gymId, Guid userId);
        Task DeleteMachineAsync(Guid machineId, Guid gymId, Guid userId);
    }
    public class MachineService : IMachineService
    {
        private readonly AppDbContext _context;

        public MachineService(AppDbContext context)
        {
            _context = context;
        }

        public async Task<CreateMachineRequestDto> CreateMachineAsync(CreateMachineRequestDto createMachineRequestDto, Guid gymId)
        {
            ArgumentNullException.ThrowIfNull(createMachineRequestDto);

            var gymExists = await _context.Gyms.AnyAsync(g => g.GymId == gymId);
            if (!gymExists)
                throw new InvalidOperationException("Gym not found.");

            var machine = new Machine
            {
                MachineId = Guid.NewGuid(),
                Name = createMachineRequestDto.Name,
                Category = createMachineRequestDto.Category,
                ImageUrl = createMachineRequestDto.ImageUrl,
                MinWeight = createMachineRequestDto.MinWeight,
                MaxWeight = createMachineRequestDto.MaxWeight,
                Quantity = createMachineRequestDto.Quantity ?? 1,
                MachineStatus = createMachineRequestDto.MachineStatus,
                LastMaintenanceDate = DateTime.SpecifyKind(createMachineRequestDto.LastMaintenanceDate ?? DateTime.Now , DateTimeKind.Utc),
                GymId = gymId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Machines.Add(machine);
            await _context.SaveChangesAsync();

            createMachineRequestDto.Quantity ??= 1;
            createMachineRequestDto.LastMaintenanceDate ??= DateTime.UtcNow;

            return createMachineRequestDto;
        }

        public async Task<IEnumerable<MachineResponseDto>> GetMachinesByGymIdAsync(Guid gymId, Guid userId)
        {
            var machines = await _context.Machines
                .Where(m => m.GymId == gymId)
                .Select(m => new MachineResponseDto
                {
                    MachineId = m.MachineId,
                    Name = m.Name,
                    Category = m.Category,
                    ImageUrl = m.ImageUrl,
                    MinWeight = m.MinWeight,
                    MaxWeight = m.MaxWeight,
                    Quantity = m.Quantity,
                    MachineStatus = m.MachineStatus,
                    LastMaintenanceDate = m.LastMaintenanceDate,
                    GymId = m.GymId,
                    CreatedAt = m.CreatedAt,
                    UpdatedAt = m.UpdatedAt
                })
                .OrderBy(m => m.Name)
                .ToListAsync();

            return machines;
        }

        public async Task<MachineResponseDto> GetMachineById(Guid machineId, Guid gymId, Guid userId)
        {
            var machine = await _context.Machines
                .FirstOrDefaultAsync(m => m.MachineId == machineId && m.GymId == gymId)
                ?? throw new KeyNotFoundException("Machine not found or does not belong to the specified gym.");

            return new MachineResponseDto
            {
                MachineId = machine.MachineId,
                Name = machine.Name,
                Category = machine.Category,
                ImageUrl = machine.ImageUrl,
                MinWeight = machine.MinWeight,
                MaxWeight = machine.MaxWeight,
                Quantity = machine.Quantity,
                MachineStatus = machine.MachineStatus,
                LastMaintenanceDate = machine.LastMaintenanceDate,
                GymId = machine.GymId,
                CreatedAt = machine.CreatedAt,
                UpdatedAt = machine.UpdatedAt
            };
        }

        public async Task<MachineResponseDto> UpdateMachineAsync(UpdateMachineRequestDto updateMachineRequestDto, Guid machineId, Guid gymId, Guid userId)
        {
            var machine = await _context.Machines
                .FirstOrDefaultAsync(m => m.MachineId == machineId && m.GymId == gymId)
                ?? throw new KeyNotFoundException("Machine not found or you do not have permission to update it.");

            if (!string.IsNullOrEmpty(updateMachineRequestDto.Name))
                machine.Name = updateMachineRequestDto.Name;

            if (updateMachineRequestDto.Category.HasValue)
                machine.Category = updateMachineRequestDto.Category.Value;

            if (updateMachineRequestDto.ImageUrl != null)
                machine.ImageUrl = updateMachineRequestDto.ImageUrl;

            if (updateMachineRequestDto.MinWeight.HasValue)
                machine.MinWeight = updateMachineRequestDto.MinWeight;

            if (updateMachineRequestDto.MaxWeight.HasValue)
                machine.MaxWeight = updateMachineRequestDto.MaxWeight;

            if (updateMachineRequestDto.Quantity.HasValue)
                machine.Quantity = updateMachineRequestDto.Quantity.Value;

            if (updateMachineRequestDto.MachineStatus.HasValue)
                machine.MachineStatus = updateMachineRequestDto.MachineStatus.Value;

            if (updateMachineRequestDto.LastMaintenanceDate.HasValue)
                machine.LastMaintenanceDate = DateTime.SpecifyKind(updateMachineRequestDto.LastMaintenanceDate.Value , DateTimeKind.Utc);

            machine.UpdatedAt = DateTime.UtcNow;

            _context.Machines.Update(machine);
            await _context.SaveChangesAsync();

            return new MachineResponseDto
            {
                MachineId = machine.MachineId,
                Name = machine.Name,
                Category = machine.Category,
                ImageUrl = machine.ImageUrl,
                MinWeight = machine.MinWeight,
                MaxWeight = machine.MaxWeight,
                Quantity = machine.Quantity,
                MachineStatus = machine.MachineStatus,
                LastMaintenanceDate = machine.LastMaintenanceDate,
                GymId = machine.GymId,
                CreatedAt = machine.CreatedAt,
                UpdatedAt = machine.UpdatedAt
            };
        }

        public async Task DeleteMachineAsync(Guid machineId, Guid gymId, Guid userId)
        {
            var machine = await _context.Machines
                .FirstOrDefaultAsync(m => m.MachineId == machineId && m.GymId == gymId)
                ?? throw new KeyNotFoundException("Machine not found or you do not have permission to delete it.");

            _context.Machines.Remove(machine);
            await _context.SaveChangesAsync();
        }
    }
}