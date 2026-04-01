using System;
using System.ComponentModel.DataAnnotations;

namespace ApartmentManagement.Models.DTOs
{
    public class CreateTenantDto
    {
        [Required]
        [MaxLength(100)]
        public string FirstName { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string LastName { get; set; } = string.Empty;

        [Required]
        [MaxLength(200)]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string Phone { get; set; } = string.Empty;

        [Required]
        public DateTime LeaseStart { get; set; }

        [Required]
        public DateTime LeaseEnd { get; set; }

        [Required]
        public int ApartmentId { get; set; }
    }

    public class UpdateTenantDto
    {
        [Required]
        [MaxLength(100)]
        public string FirstName { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string LastName { get; set; } = string.Empty;

        [Required]
        [MaxLength(200)]
        [EmailAddress]
        public string Email { get; set; } = string.Empty;

        [Required]
        [MaxLength(50)]
        public string Phone { get; set; } = string.Empty;

        [Required]
        public DateTime LeaseStart { get; set; }

        [Required]
        public DateTime LeaseEnd { get; set; }

        [Required]
        public int ApartmentId { get; set; }
    }

    public class TenantDto
    {
        public int Id { get; set; }
        public string FirstName { get; set; } = string.Empty;
        public string LastName { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public string Phone { get; set; } = string.Empty;
        public DateTime LeaseStart { get; set; }
        public DateTime LeaseEnd { get; set; }
        public int ApartmentId { get; set; }
        public bool IsActive { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
    }
}
