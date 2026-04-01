using System;
using System.Threading.Tasks;
using ApartmentManagement.Models;
using ApartmentManagement.Utilities;

namespace ApartmentManagement.Data
{
    public static class DbInitializer
    {
        public static async Task SeedAsync(AppDbContext context)
        {
            // Ensure database is created
            await context.Database.EnsureCreatedAsync();

            // Seed admin user if none exists
            if (!await context.Users.AnyAsync())
            {
                var adminUser = new User
                {
                    Username = "admin",
                    Email = "admin@apartmentmanagement.com",
                    PasswordHash = PasswordHasher.Hash("Admin123!"),
                    Role = UserRole.Admin,
                    CreatedAt = DateTime.UtcNow
                };

                context.Users.Add(adminUser);
                await context.SaveChangesAsync();
            }
        }
    }
}
