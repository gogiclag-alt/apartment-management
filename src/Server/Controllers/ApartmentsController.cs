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
    public class ApartmentsController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IAuditService _auditService;
        private readonly IFileUploadService _fileUploadService;
        private readonly ILogger<ApartmentsController> _logger;

        public ApartmentsController(
            AppDbContext context,
            IAuditService auditService,
            IFileUploadService fileUploadService,
            ILogger<ApartmentsController> logger)
        {
            _context = context;
            _auditService = auditService;
            _fileUploadService = fileUploadService;
            _logger = logger;
        }

        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetAll([FromQuery] int page = 1, int pageSize = 20)
        {
            var query = _context.Apartments.AsQueryable();

            var total = await query.CountAsync();
            var apartments = await query
                .OrderBy(a => a.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(a => new ApartmentListDto
                {
                    Id = a.Id,
                    Name = a.Name,
                    Address = a.Address,
                    City = a.City,
                    SquareMeters = a.SquareMeters,
                    Rooms = a.Rooms,
                    Price = a.Price,
                    IsAvailable = a.IsAvailable
                })
                .ToListAsync();

            return Ok(new
            {
                success = true,
                data = apartments,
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
            var apartment = await _context.Apartments.FindAsync(id);
            if (apartment == null)
            {
                return NotFound(new { success = false, message = "Apartment not found" });
            }

            var dto = new ApartmentDto
            {
                Id = apartment.Id,
                Name = apartment.Name,
                Description = apartment.Description,
                Address = apartment.Address,
                City = apartment.City,
                SquareMeters = apartment.SquareMeters,
                Rooms = apartment.Rooms,
                Price = apartment.Price,
                IsAvailable = apartment.IsAvailable,
                OccupiedByTenantId = apartment.OccupiedByTenantId,
                CreatedAt = apartment.CreatedAt,
                UpdatedAt = apartment.UpdatedAt,
                PhotoPaths = apartment.PhotoPaths
            };

            return Ok(new { success = true, data = dto });
        }

        [HttpPost]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> Create([FromBody] CreateApartmentDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(new { success = false, message = "Invalid request", errors = ModelState });

            var userId = GetCurrentUserId();

            var apartment = new Apartment
            {
                Name = dto.Name,
                Description = dto.Description,
                Address = dto.Address,
                City = dto.City,
                SquareMeters = dto.SquareMeters,
                Rooms = dto.Rooms,
                Price = dto.Price,
                IsAvailable = dto.IsAvailable,
                OccupiedByTenantId = dto.OccupiedByTenantId,
                CreatedAt = DateTime.UtcNow,
                UpdatedAt = DateTime.UtcNow
            };

            _context.Apartments.Add(apartment);
            await _context.SaveChangesAsync();

            var created = await _context.Apartments.FindAsync(apartment.Id);

            await _auditService.LogAsync(userId, AuditAction.Create, "Apartment", apartment.Id.ToString(), null, apartment);

            _logger.LogInformation("Apartment created: {ApartmentId} by user {UserId}", apartment.Id, userId);

            var resultDto = new ApartmentDto
            {
                Id = created!.Id,
                Name = created.Name,
                Description = created.Description,
                Address = created.Address,
                City = created.City,
                SquareMeters = created.SquareMeters,
                Rooms = created.Rooms,
                Price = created.Price,
                IsAvailable = created.IsAvailable,
                OccupiedByTenantId = created.OccupiedByTenantId,
                CreatedAt = created.CreatedAt,
                UpdatedAt = created.UpdatedAt,
                PhotoPaths = created.PhotoPaths
            };

            return CreatedAtAction(nameof(GetById), new { id = apartment.Id }, new { success = true, message = "Apartment created successfully", data = resultDto });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateApartmentDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(new { success = false, message = "Invalid request", errors = ModelState });

            var apartment = await _context.Apartments.FindAsync(id);
            if (apartment == null)
            {
                return NotFound(new { success = false, message = "Apartment not found" });
            }

            var userId = GetCurrentUserId();
            var oldValues = new
            {
                apartment.Name,
                apartment.Description,
                apartment.Address,
                apartment.City,
                apartment.SquareMeters,
                apartment.Rooms,
                apartment.Price,
                apartment.IsAvailable,
                apartment.OccupiedByTenantId
            };

            apartment.Name = dto.Name;
            apartment.Description = dto.Description;
            apartment.Address = dto.Address;
            apartment.City = dto.City;
            apartment.SquareMeters = dto.SquareMeters;
            apartment.Rooms = dto.Rooms;
            apartment.Price = dto.Price;
            apartment.IsAvailable = dto.IsAvailable;
            apartment.OccupiedByTenantId = dto.OccupiedByTenantId;
            apartment.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            await _auditService.LogAsync(userId, AuditAction.Update, "Apartment", id.ToString(), oldValues, apartment);

            _logger.LogInformation("Apartment updated: {ApartmentId} by user {UserId}", id, userId);

            return Ok(new { success = true, message = "Apartment updated successfully" });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> Delete(int id)
        {
            var apartment = await _context.Apartments.FindAsync(id);
            if (apartment == null)
            {
                return NotFound(new { success = false, message = "Apartment not found" });
            }

            if (!apartment.IsAvailable || apartment.OccupiedByTenantId != null)
            {
                return BadRequest(new { success = false, message = "Cannot delete apartment that is occupied or not available" });
            }

            var userId = GetCurrentUserId();
            var oldValues = new { apartment.Name, apartment.Address, apartment.City };

            // Delete associated photos
            foreach (var photo in apartment.PhotoPaths)
            {
                await _fileUploadService.DeletePhotoAsync(photo);
            }

            _context.Apartments.Remove(apartment);
            await _context.SaveChangesAsync();
            await _auditService.LogAsync(userId, AuditAction.Delete, "Apartment", id.ToString(), oldValues, null);

            _logger.LogInformation("Apartment deleted: {ApartmentId} by user {UserId}", id, userId);

            return Ok(new { success = true, message = "Apartment deleted successfully" });
        }

        [HttpPost("{id}/photos")]
        [Authorize(Roles = "Admin,Manager")]
        [Consumes("multipart/form-data")]
        public async Task<IActionResult> UploadPhotos(int id, [FromForm] List<IFormFile> files)
        {
            if (files == null || files.Count == 0)
            {
                return BadRequest(new { success = false, message = "No files provided" });
            }

            var apartment = await _context.Apartments.FindAsync(id);
            if (apartment == null)
            {
                return NotFound(new { success = false, message = "Apartment not found" });
            }

            var savedPaths = await _fileUploadService.SaveApartmentPhotosAsync(id, files);
            apartment.PhotoPaths.AddRange(savedPaths);
            apartment.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { success = true, message = "Photos uploaded successfully", data = savedPaths });
        }

        [HttpDelete("{id}/photos/{photoIndex}")]
        [Authorize(Roles = "Admin,Manager")]
        public async Task<IActionResult> DeletePhoto(int id, int photoIndex)
        {
            var apartment = await _context.Apartments.FindAsync(id);
            if (apartment == null)
            {
                return NotFound(new { success = false, message = "Apartment not found" });
            }

            if (photoIndex < 0 || photoIndex >= apartment.PhotoPaths.Count)
            {
                return BadRequest(new { success = false, message = "Invalid photo index" });
            }

            var photoPath = apartment.PhotoPaths[photoIndex];
            await _fileUploadService.DeletePhotoAsync(photoPath);
            apartment.PhotoPaths.RemoveAt(photoIndex);
            apartment.UpdatedAt = DateTime.UtcNow;
            await _context.SaveChangesAsync();

            return Ok(new { success = true, message = "Photo deleted successfully" });
        }

        [HttpGet("available")]
        [AllowAnonymous]
        public async Task<IActionResult> GetAvailable([FromQuery] int page = 1, int pageSize = 20)
        {
            var query = _context.Apartments.Where(a => a.IsAvailable).AsQueryable();

            var total = await query.CountAsync();
            var apartments = await query
                .OrderBy(a => a.Price)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(a => new ApartmentListDto
                {
                    Id = a.Id,
                    Name = a.Name,
                    Address = a.Address,
                    City = a.City,
                    SquareMeters = a.SquareMeters,
                    Rooms = a.Rooms,
                    Price = a.Price,
                    IsAvailable = a.IsAvailable
                })
                .ToListAsync();

            return Ok(new
            {
                success = true,
                data = apartments,
                pagination = new
                {
                    page,
                    pageSize,
                    total,
                    totalPages = (int)Math.Ceiling((double)total / pageSize)
                }
            });
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(userIdClaim, out var userId) ? userId : throw new UnauthorizedAccessException("Invalid user token");
        }
    }
}
