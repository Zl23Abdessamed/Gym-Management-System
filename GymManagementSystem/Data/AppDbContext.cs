using GymManagementSystem.Models;
using Microsoft.EntityFrameworkCore;

namespace GymManagementSystem.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options) { }
        
        public DbSet<User> Users { get; set; }
        public DbSet<Coach> Coaches { get; set; }

        public DbSet<Member> Members { get; set; }

        public DbSet<Gym> Gyms { get; set; }
        public DbSet<GymHours> GymHours { get; set; }
        public DbSet<GymCalendar> GymCalendars { get; set; }

        public DbSet<Machine> Machines { get; set; }
        public DbSet<Product> Products { get; set; }

        public DbSet<GymManagementSystem.Models.Program> Programs { get; set; }

        public DbSet<MemberWorkout> MemberWorkouts { get; set; }
        public DbSet<MemberNote> MemberNotes { get; set; }

        public DbSet<Payment> Payments { get; set; }
        public DbSet<SalesTransaction> SalesTransactions { get; set; }
        public DbSet<SessionAttendance> SessionAttendances { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<User>(b =>
            {
                b.ToTable("Users");

                b.HasDiscriminator<string>("Discriminator")
                    .HasValue<User>("User")
                    .HasValue<Coach>("Coach")
                    .HasValue<Member>("Member");

                b.Property(u => u.Role)
                    .HasConversion<string>()
                    .IsRequired();

                b.HasIndex(u => u.Email).IsUnique();

            });


            modelBuilder.Entity<Gym>(b =>
            {
                b.ToTable("Gyms");

                b.HasOne(g => g.Owner)
                    .WithOne()
                    .HasForeignKey<Gym>(g => g.OwnerId)
                    .OnDelete(DeleteBehavior.Restrict);

                b.HasIndex(g => g.OwnerId).IsUnique();
            });

            modelBuilder.Entity<GymHours>(b =>
            {
                b.ToTable("GymHours");

                b.HasOne(gh => gh.Gym)
                    .WithMany()
                    .HasForeignKey(gh => gh.GymId)
                    .OnDelete(DeleteBehavior.Cascade);

                b.HasIndex(gh => new { gh.GymId, gh.DayOfWeek }).IsUnique();
            });


            modelBuilder.Entity<GymCalendar>(b =>
            {
                b.ToTable("GymCalendars");

                b.HasOne(c => c.Gym)
                    .WithMany()
                    .HasForeignKey(c => c.GymId)
                    .OnDelete(DeleteBehavior.Cascade);

                b.Property(c => c.EventType).HasConversion<string>();
            });

            modelBuilder.Entity<Machine>(b =>
            {
                b.ToTable("Machines");

                b.HasOne(m => m.Gym)
                    .WithMany()
                    .HasForeignKey(m => m.GymId)
                    .OnDelete(DeleteBehavior.Cascade);

                b.Property(m => m.MachineStatus).HasConversion<string>();
                b.Property(m => m.Category).HasConversion<string>();
            });


            modelBuilder.Entity<Product>(b =>
            {
                b.ToTable("Products");

                b.HasOne(p => p.Gym)
                    .WithMany()
                    .HasForeignKey(p => p.GymId)
                    .OnDelete(DeleteBehavior.Cascade);

                b.Property(p => p.Category).HasConversion<string>();
            });


            modelBuilder.Entity<GymManagementSystem.Models.Program>(b =>
            {
                b.ToTable("Programs");

                b.HasOne(p => p.Gym)
                    .WithMany()
                    .HasForeignKey(p => p.GymId)
                    .OnDelete(DeleteBehavior.Cascade);

                b.HasOne(p => p.Coach)
                    .WithMany()
                    .HasForeignKey(p => p.CoachId)
                    .OnDelete(DeleteBehavior.Restrict);

                b.Property(p => p.ProgramType).HasConversion<string>();
            });


            modelBuilder.Entity<MemberWorkout>(b =>
            {
                b.ToTable("MemberWorkouts");

                b.HasOne(w => w.Member)
                    .WithMany()
                    .HasForeignKey(w => w.MemberId)
                    .OnDelete(DeleteBehavior.Cascade);

                b.Property(w => w.Status).HasConversion<string>();
            });

            modelBuilder.Entity<MemberNote>(b =>
            {
                b.ToTable("MemberNotes");

                b.HasOne(n => n.Member)
                    .WithMany()
                    .HasForeignKey(n => n.MemberId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<Payment>(b =>
            {
                b.ToTable("Payments");

                b.HasOne(p => p.Member)
                    .WithMany()
                    .HasForeignKey(p => p.MemberId)
                    .OnDelete(DeleteBehavior.Cascade);

                b.Property(p => p.Status).HasConversion<string>();
                b.Property(p => p.PaymentFor).HasConversion<string>();
                b.Property(p => p.PaymentMethod).HasConversion<string>();
            });

            modelBuilder.Entity<SalesTransaction>(b =>
            {
                b.ToTable("SalesTransactions");

                b.HasOne(s => s.Member)
                    .WithMany()
                    .HasForeignKey(s => s.MemberId)
                    .OnDelete(DeleteBehavior.SetNull);

                b.HasOne(s => s.Product)
                    .WithMany()
                    .HasForeignKey(s => s.ProductId)
                    .OnDelete(DeleteBehavior.Restrict);
            });

            modelBuilder.Entity<SessionAttendance>(b =>
            {
                b.ToTable("SessionAttendances");

                b.HasOne(a => a.Member)
                    .WithMany()
                    .HasForeignKey(a => a.MemberId)
                    .OnDelete(DeleteBehavior.Cascade);
            });


            modelBuilder.Entity<Coach>()
                .Property(c => c.Specialization)
                .HasConversion<string>();

            modelBuilder.Entity<Member>()
                .Property(m => m.MembershipType)
                .HasConversion<string>();
        }
    }
}
