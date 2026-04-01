using System.Security.Claims;
using ApartmentManagement.Data;
using ApartmentManagement.Models;
using ApartmentManagement.Models.DTOs;
using ApartmentManagement.Services;
using ApartmentManagement.Utilities;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ApartmentManagement.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin")]
    public class UsersController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IAuditService _auditService;

        public UsersController(AppDbContext context, IAuditService auditService)
        {
            _context = context;
            _auditService = auditService;
        }

        [HttpGet]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetAll([FromQuery] int page = 1, int pageSize = 20)
        {
            var query = _context.Users.AsQueryable();

            var total = await query.CountAsync();
            var users = await query
                .OrderBy(u => u.CreatedAt)
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(u => new UserListDto
                {
                    Id = u.Id,
                    Username = u.Username,
                    Email = u.Email,
                    Role = u.Role
                })
                .ToListAsync();

            return Ok(new
            {
                success = true,
                data = users,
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
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> GetById(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound(new { success = false, message = "User not found" });
            }

            var dto = new UserDto
            {
                Id = user.Id,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role,
                CreatedAt = user.CreatedAt,
                UpdatedAt = user.UpdatedAt
            };

            return Ok(new { success = true, data = dto });
        }

        [HttpPost]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Create([FromBody] CreateUserDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(new { success = false, message = "Invalid request", errors = ModelState });

            var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.Email == dto.Email || u.Username == dto.Username);
            if (existingUser != null)
            {
                return BadRequest(new { success = false, message = "User with this email or username already exists" });
            }

            var userId = GetCurrentUserId();

            var user = new User
            {
                Username = dto.Username,
                Email = dto.Email,
                PasswordHash = PasswordHasher.Hash(dto.Password),
                Role = dto.Role,
                CreatedAt = DateTime.UtcNow
            };

            _context.Users.Add(user);
            await _context.SaveChangesAsync();
            await _auditService.LogAsync(userId, AuditAction.Create, "User", user.Id.ToString(), null, user);

            var created = await _context.Users.FindAsync(user.Id);
            var resultDto = new UserDto
            {
                Id = created!.Id,
                Username = created.Username,
                Email = created.Email,
                Role = created.Role,
                CreatedAt = created.CreatedAt,
                UpdatedAt = created.UpdatedAt
            };

            return CreatedAtAction(nameof(GetById), new { id = user.Id }, new { success = true, message = "User created successfully", data = resultDto });
        }

        [HttpPut("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Update(int id, [FromBody] UpdateUserDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(new { success = false, message = "Invalid request", errors = ModelState });

            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound(new { success = false, message = "User not found" });
            }

            var currentUserId = GetCurrentUserId();
            var oldValues = new
            {
                user.Username,
                user.Email,
                user.Role
            };

            user.Username = dto.Username;
            user.Email = dto.Email;
            user.Role = dto.Role;
            user.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();
            await _auditService.LogAsync(currentUserId, AuditAction.Update, "User", id.ToString(), oldValues, user);

            return Ok(new { success = true, message = "User updated successfully" });
        }

        [HttpDelete("{id}")]
        [Authorize(Roles = "Admin")]
        public async Task<IActionResult> Delete(int id)
        {
            var user = await _context.Users.FindAsync(id);
            if (user == null)
            {
                return NotFound(new { success = false, message = "User not found" });
            }

            var currentUserId = GetCurrentUserId();
            var oldValues = new { user.Username, user.Email, user.Role };

            _context.Users.Remove(user);
            await _context.SaveChangesAsync();
            await _auditService.LogAsync(currentUserId, AuditAction.Delete, "User", id.ToString(), oldValues, null);

            return Ok(new { success = true, message = "User deleted successfully" });
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.TryParse(userIdClaim, out var userId) ? userId : throw new UnauthorizedAccessException("Invalid user token");
        }
    }
}
