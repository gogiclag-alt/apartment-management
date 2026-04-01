using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;

namespace ApartmentManagement.Models.DTOs
{
    public class CreateApartmentDto
    {
        [Required]
        [MaxLength(200)]
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        [Required]
        [MaxLength(500)]
        public string Address { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string City { get; set; } = string.Empty;

        [Range(1, double.MaxValue)]
        public decimal SquareMeters { get; set; }

        [Range(1, 20)]
        public int Rooms { get; set; }

        [Range(0, double.MaxValue)]
        public decimal Price { get; set; }

        public bool IsAvailable { get; set; } = true;

        public int? OccupiedByTenantId { get; set; }

        public List<string>? PhotoPaths { get; set; }
    }

    public class UpdateApartmentDto
    {
        [Required]
        [MaxLength(200)]
        public string Name { get; set; } = string.Empty;

        public string? Description { get; set; }

        [Required]
        [MaxLength(500)]
        public string Address { get; set; } = string.Empty;

        [Required]
        [MaxLength(100)]
        public string City { get; set; } = string.Empty;

        [Range(1, double.MaxValue)]
        public decimal SquareMeters { get; set; }

        [Range(1, 20)]
        public int Rooms { get; set; }

        [Range(0, double.MaxValue)]
        public decimal Price { get; set; }

        public bool IsAvailable { get; set; }

        public int? OccupiedByTenantId { get; set; }

        public List<string>? PhotoPaths { get; set; }
    }

    public class ApartmentDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public string Address { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public decimal SquareMeters { get; set; }
        public int Rooms { get; set; }
        public decimal Price { get; set; }
        public bool IsAvailable { get; set; }
        public int? OccupiedByTenantId { get; set; }
        public DateTime CreatedAt { get; set; }
        public DateTime UpdatedAt { get; set; }
        public List<string> PhotoPaths { get; set; } = new();
    }

    public class ApartmentListDto
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string Address { get; set; } = string.Empty;
        public string City { get; set; } = string.Empty;
        public decimal SquareMeters { get; set; }
        public int Rooms { get; set; }
        public decimal Price { get; set; }
        public bool IsAvailable { get; set; }
    }
}
