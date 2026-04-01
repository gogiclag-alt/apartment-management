using System.Security.Claims;
using AspNetCoreRateLimit;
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
    public class AuthController : ControllerBase
    {
        private readonly AppDbContext _context;
        private readonly IJwtTokenService _tokenService;
        private readonly IEmailService _emailService;

        public AuthController(AppDbContext context, IJwtTokenService tokenService, IEmailService emailService)
        {
            _context = context;
            _tokenService = tokenService;
            _emailService = emailService;
        }

        [HttpPost("register")]
        public async Task<IActionResult> Register([FromBody] RegisterDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(new { success = false, message = "Invalid request", errors = ModelState });

            var existingUser = await _context.Users.FirstOrDefaultAsync(u => u.Email == dto.Email || u.Username == dto.Username);
            if (existingUser != null)
            {
                return BadRequest(new { success = false, message = "User with this email or username already exists" });
            }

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

            var token = _tokenService.GenerateToken(user);
            var response = new AuthResponseDto
            {
                UserId = user.Id,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role,
                Token = token,
                ExpiresAt = DateTime.UtcNow.AddMinutes(int.Parse(HttpContext.RequestServices.GetRequiredService<IConfiguration>()["Jwt:ExpiryInMinutes"] ?? "1440"))
            };

            // Send welcome email asynchronously (fire and forget)
            try
            {
                await _emailService.SendWelcomeEmailAsync(user.Email, user.Username);
            }
            catch { /* Log but don't fail registration */ }

            return CreatedAtAction(nameof(Register), new { success = true, message = "User registered successfully", data = response });
        }

        [HttpPost("login")]
        public async Task<IActionResult> Login([FromBody] LoginDto dto)
        {
            if (!ModelState.IsValid) return BadRequest(new { success = false, message = "Invalid request", errors = ModelState });

            var user = await _context.Users.FirstOrDefaultAsync(u => u.Email == dto.Email);
            if (user == null || !PasswordHasher.Verify(dto.Password, user.PasswordHash))
            {
                return Unauthorized(new { success = false, message = "Invalid email or password" });
            }

            var token = _tokenService.GenerateToken(user);
            var response = new AuthResponseDto
            {
                UserId = user.Id,
                Username = user.Username,
                Email = user.Email,
                Role = user.Role,
                Token = token,
                ExpiresAt = DateTime.UtcNow.AddMinutes(int.Parse(HttpContext.RequestServices.GetRequiredService<IConfiguration>()["Jwt:ExpiryInMinutes"] ?? "1440"))
            };

            return Ok(new { success = true, message = "Login successful", data = response });
        }
    }
}
