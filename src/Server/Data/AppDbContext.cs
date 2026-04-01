using System;
using System.Linq;
using ApartmentManagement.Models;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Storage.ValueConversion;

namespace ApartmentManagement.Data
{
    public class AppDbContext : DbContext
    {
        public AppDbContext(DbContextOptions<AppDbContext> options) : base(options)
        {
        }

        public DbSet<Apartment> Apartments { get; set; }
        public DbSet<Tenant> Tenants { get; set; }
        public DbSet<User> Users { get; set; }
        public DbSet<AuditLog> AuditLogs { get; set; }

        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            // User
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Username)
                .IsUnique();
            modelBuilder.Entity<User>()
                .HasIndex(u => u.Email)
                .IsUnique();

            // Tenant relationships
            modelBuilder.Entity<Tenant>()
                .HasOne(t => t.Apartment)
                .WithMany()
                .HasForeignKey(t => t.ApartmentId)
                .OnDelete(DeleteBehavior.Restrict);

            // Tenant IsActive → NUMBER(1) for Oracle (avoid BOOLEAN)
            modelBuilder.Entity<Tenant>()
                .Property(t => t.IsActive)
                .HasColumnType("NUMBER(1)");

            // Apartment relationships
            modelBuilder.Entity<Apartment>()
                .HasOne(a => a.OccupiedByTenant)
                .WithMany()
                .HasForeignKey(a => a.OccupiedByTenantId)
                .OnDelete(DeleteBehavior.SetNull);

            // AuditLog relationships
            modelBuilder.Entity<AuditLog>()
                .HasOne(a => a.User)
                .WithMany()
                .HasForeignKey(a => a.UserId)
                .OnDelete(DeleteBehavior.Restrict);

            // Store PhotoPaths as JSON in a single column
            modelBuilder.Entity<Apartment>()
                .Property(a => a.PhotoPaths)
                .HasConversion(
                    v => string.Join(',', v),
                    v => v.Split(',', StringSplitOptions.RemoveEmptyEntries).ToList()
                );

            // No default schema needed for SQLite
        }

        public override int SaveChanges()
        {
            UpdateTimestamps();
            return base.SaveChanges();
        }

        public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            UpdateTimestamps();
            return base.SaveChangesAsync(cancellationToken);
        }

        private void UpdateTimestamps()
        {
            var entries = ChangeTracker.Entries()
                .Where(e => e.Entity is Apartment || e.Entity is Tenant || e.Entity is User);

            foreach (var entry in entries)
            {
                if (entry.State == EntityState.Modified)
                {
                    var updatedAt = entry.Property("UpdatedAt");
                    if (updatedAt != null)
                    {
                        updatedAt.CurrentValue = DateTime.UtcNow;
                    }
                }
                else if (entry.State == EntityState.Added)
                {
                    var createdAt = entry.Property("CreatedAt");
                    var updatedAt = entry.Property("UpdatedAt");
                    if (createdAt != null)
                    {
                        createdAt.CurrentValue = DateTime.UtcNow;
                    }
                    if (updatedAt != null)
                    {
                        updatedAt.CurrentValue = DateTime.UtcNow;
                    }
                }
            }
        }
    }
}
