using System.Security.Claims;
using ApartmentManagement.Data;
using ApartmentManagement.Models;
using ApartmentManagement.Models.DTOs;
using ApartmentManagement.Services;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ApartmentManagement.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize]
    public class TenantsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IAuditService _auditService;
        private readonly IEmailService _emailService;
        private readonly ILogger<TenantsController> _logger;

        public TenantsController(
            AppDbContext context,
            IAuditService auditService,
            IEmailService emailService,
            ILogger<TenantsController> logger)
        {
            _context = context;
            _auditService = auditService;
            _emailService = emailService;
            _logger = logger;
        }

        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetAll([FromQuery] int page = 1, int pageSize = 20)
        {
            var query = _context.Tenants
                .Include(t => t.Apartment)
                .AsQueryable();

            var total = await query.CountAsync();
            var tenants = await query
                .OrderBy(t => t.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(t => new TenantDto
                {
                    Id = t.Id,
                    FirstName = t.FirstName,
                    LastName = t.LastName,
                    Email = t.Email,
                    Phone = t.Phone,
                    LeaseStart = t.LeaseStart,
                    LeaseEnd = t.LeaseEnd,
                    ApartmentId = t.ApartmentId,
                    IsActive = t.IsActive,
                    CreatedAt = t.CreatedAt,
                    UpdatedAt = t.UpdatedAt
                })
                .ToListAsync();

            return Ok(new
            {
                success = true,
                data = tenants,
                pagination = new
                {
                    page,
                    pageSize,
                    total,
                    totalPages = (int)Math.Ceiling((double)total / pageSize)
                }
            });
        }

        [HttpGet("{id}")]
        [AllowAnonymous]
        public async Task<IActionResult> GetById(int id)
        {
            var tenant = await _context.Tenants
                .Include(t => t.Apartment)
                .FirstOrDefaultAsync(t => t.Id == id);

            if (tenant == null)
            {
                return NotFound(new { success = false, message = "Tenant not found" });
            }

            var dto = new TenantDto
            {
                Id = tenant.Id,
                FirstName = tenant.FirstName,
                LastName = tenant.LastName,
                Email = tenant.Email,
                Phone = tenant.Phone,
                LeaseStart = tenant.LeaseStart,
                LeaseEnd = tenant.LeaseEnd,
                ApartmentId = tenant.ApartmentId,
                IsActive = tenant.IsActive,
                CreatedAt = tenant.CreatedAt,
                UpdatedAt = tenant.UpdatedAt
            };

            return Ok(new { success = true, data = dto });
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> Create([FromBody] CreateTenantDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(new { success = false, message = "Invalid request", errors = ModelState });

            // Validate lease dates
            if (dto.LeaseEnd <= dto.LeaseStart)
            {
                return BadRequest(new { success = false, message = "Lease end date must be after start date" });
            }

            // Check if apartment exists and is available
            var apartment = await _context.Apartments.FindAsync(dto.ApartmentId);
            if (apartment == null)
            {
                return BadRequest(new { success = false, message = "Apartment not found" });
            }

            if (!apartment.IsAvailable)
            {
                return BadRequest(new { success = false, message = "Apartment is not available" });
            }

            var userId = GetCurrentUserId();

            var tenant = new Tenant
            {
                FirstName = dto.FirstName,
                LastName = dto.LastName,
                Email = dto.Email,
                Phone = dto.Phone,
                LeaseStart = dto.LeaseStart,
                LeaseEnd = dto.LeaseEnd,
                ApartmentId = dto.ApartmentId,
                IsActive = true,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Tenants.Add(tenant);
            await _context.SaveChangesAsync(); // Generate tenant ID

            // Mark apartment as occupied after tenant is saved
            apartment.IsAvailable = false;
            apartment.OccupiedByTenantId = tenant.Id;
            apartment.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            await _auditService.LogAsync(userId, AuditAction.Create, "Tenant", tenant.Id.ToString(), null, tenant);

            _logger.LogInformation("Tenant created: {TenantId} for apartment {ApartmentId} by user {UserId}", tenant.Id, tenant.ApartmentId, userId);

            // Send welcome email
            try
            {
                var fullName = $"{tenant.FirstName} {tenant.LastName}";
                await _emailService.SendWelcomeEmailAsync(tenant.Email, fullName);
            }
            catch { /* Log but don't fail */ }

            var resultDto = new TenantDto
            {
                Id = tenant.Id,
                FirstName = tenant.FirstName,
                LastName = tenant.LastName,
                Email = tenant.Email,
                Phone = tenant.Phone,
                LeaseStart = tenant.LeaseStart,
                LeaseEnd = tenant.LeaseEnd,
                ApartmentId = tenant.ApartmentId,
                IsActive = tenant.IsActive,
                CreatedAt = tenant.CreatedAt,
                UpdatedAt = tenant.UpdatedAt
            };

            return CreatedAtAction(nameof(GetById), new { id = tenant.Id }, new { success = true, message = "Tenant created successfully", data = resultDto });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateTenantDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(new { success = false, message = "Invalid request", errors = ModelState });

            if (dto.LeaseEnd <= dto.LeaseStart)
            {
                return BadRequest(new { success = false, message = "Lease end date must be after start date" });
            }

            var tenant = await _context.Tenants.FindAsync(id);
            if (tenant == null)
            {
                return NotFound(new { success = false, message = "Tenant not found" });
            }

            var userId = GetCurrentUserId();
            var oldValues = new
            {
                tenant.FirstName,
                tenant.LastName,
                tenant.Email,
                tenant.Phone,
                tenant.LeaseStart,
                tenant.LeaseEnd,
                tenant.ApartmentId
            };

            tenant.FirstName = dto.FirstName;
            tenant.LastName = dto.LastName;
            tenant.Email = dto.Email;
            tenant.Phone = dto.Phone;
            tenant.LeaseStart = dto.LeaseStart;
            tenant.LeaseEnd = dto.LeaseEnd;
            tenant.ApartmentId = dto.ApartmentId;
            tenant.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            await _auditService.LogAsync(userId, AuditAction.Update, "Tenant", id.ToString(), oldValues, tenant);

            _logger.LogInformation("Tenant updated: {TenantId} by user {UserId}", id, userId);

            return Ok(new { success = true, message = "Tenant updated successfully" });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> Delete(int id)
        {
            var tenant = await _context.Tenants.FindAsync(id);
            if (tenant == null)
            {
                return NotFound(new { success = false, message = "Tenant not found" });
            }

            var userId = GetCurrentUserId();
            var oldValues = new { tenant.FirstName, tenant.LastName, tenant.Email };

            _context.Tenants.Remove(tenant);
            await _context.SaveChangesAsync();
            await _auditService.LogAsync(userId, AuditAction.Delete, "Tenant", id.ToString(), oldValues, null);

            _logger.LogInformation("Tenant deleted: {TenantId} by user {UserId}", id, userId);

            return Ok(new { success = true, message = "Tenant deleted successfully" });
        }

        [HttpGet("expiring")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> GetExpiringLeases([FromQuery] int daysThreshold = 30)
        {
            var expiryDate = DateTime.UtcNow.AddDays(daysThreshold);

            var tenants = await _context.Tenants
                .Include(t => t.Apartment)
                .Where(t => t.IsActive && t.LeaseEnd <= expiryDate && t.LeaseEnd > DateTime.UtcNow)
                .OrderBy(t => t.LeaseEnd)
                .Select(t => new
                {
                    t.Id,
                    Name = t.FirstName + " " + t.LastName,
                    t.Email,
                    t.Phone,
                    ApartmentName = t.Apartment.Name,
                    t.LeaseStart,
                    t.LeaseEnd,
                    DaysRemaining = (t.LeaseEnd - DateTime.UtcNow).Days
                })
                .ToListAsync();

            return Ok(new { success = true, data = tenants, thresholdDays = daysThreshold });
        }

        [HttpPost("{id}/send-lease-expiry")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> SendLeaseExpiryNotification(int id, int daysThreshold = 30)
        {
            var tenant = await _context.Tenants
                .Include(t => t.Apartment)
                .FirstOrDefaultAsync(t => t.Id == id);

            if (tenant == null)
            {
                return NotFound(new { success = false, message = "Tenant not found" });
            }

            if (!tenant.IsActive)
            {
                return BadRequest(new { success = false, message = "Tenant is not active" });
            }

            var daysRemaining = (tenant.LeaseEnd - DateTime.UtcNow).Days;
            if (daysRemaining > daysThreshold)
            {
                return BadRequest(new { success = false, message = $"Lease does not expire within {daysThreshold} days" });
            }

            try
            {
                await _emailService.SendLeaseExpiryNotificationAsync(
                    tenant.Email,
                    $"{tenant.FirstName} {tenant.LastName}",
                    daysRemaining,
                    tenant.Apartment.Name
                );

                return Ok(new { success = true, message = "Lease expiry notification email sent" });
            }
            catch (Exception ex)
            {
                _logger.LogError(ex, "Failed to send lease expiry email to tenant {TenantId}", id);
                return StatusCode(500, new { success = false, message = "Failed to send email" });
            }
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(userIdClaim, out var userId) ? userId : throw new UnauthorizedAccessException("Invalid user token");
        }
    }
}
