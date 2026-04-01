using System.Security.Claims;
using ApartmentManagement.Data;
using ApartmentManagement.Models;
using ApartmentManagement.Models.DTOs;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;

namespace ApartmentManagement.Controllers
{
    [ApiController]
    [Route("api/[controller]")]
    [Authorize(Roles = "Admin,Manager")]
    public class AuditLogsController : ControllerBase
    {
        private readonly AppDbContext _context;

        public AuditLogsController(AppDbContext context)
        {
            _context = context;
        }

        [HttpGet]
        [AllowAnonymous]
        public async Task<IActionResult> GetAll([FromQuery] int page = 1, int pageSize = 50)
        {
            var query = _context.AuditLogs
                .Include(a => a.User)
                .OrderByDescending(a => a.Timestamp)
                .AsQueryable();

            var total = await query.CountAsync();

            var logs = await query
                .Skip((page - 1) * pageSize)
                .Take(pageSize)
                .Select(log => new AuditLogListDto
                {
                    Id = log.Id,
                    UserName = log.User.Username,
                    Action = log.Action,
                    EntityType = log.EntityType,
                    EntityId = log.EntityId,
                    Timestamp = log.Timestamp
                })
                .ToListAsync();

            return Ok(new
            {
                success = true,
                data = logs,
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
            var log = await _context.AuditLogs
                .Include(l => l.User)
                .FirstOrDefaultAsync(l => l.Id == id);

            if (log == null)
            {
                return NotFound(new { success = false, message = "Audit log not found" });
            }

            var dto = new AuditLogDto
            {
                Id = log.Id,
                UserId = log.UserId,
                UserName = log.User.Username,
                Action = log.Action,
                EntityType = log.EntityType,
                EntityId = log.EntityId,
                Timestamp = log.Timestamp,
                OldValues = log.OldValuesObject,
                NewValues = log.NewValuesObject
            };

            return Ok(new { success = true, data = dto });
        }

        [HttpGet("entity/{entityType}/{entityId}")]
        public async Task<IActionResult> GetByEntity(string entityType, string entityId)
        {
            var logs = await _context.AuditLogs
                .Include(l => l.User)
                .Where(l => l.EntityType == entityType && l.EntityId == entityId)
                .OrderByDescending(l => l.Timestamp)
                .Select(log => new AuditLogListDto
                {
                    Id = log.Id,
                    UserName = log.User.Username,
                    Action = log.Action,
                    EntityType = log.EntityType,
                    EntityId = log.EntityId,
                    Timestamp = log.Timestamp
                })
                .ToListAsync();

            return Ok(new { success = true, data = logs });
        }
    }
}
