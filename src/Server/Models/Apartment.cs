using System;
using System.Collections.Generic;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace ApartmentManagement.Models
{
    public class Apartment
    {
        [Key]
        public int Id { get; set; }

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
        [Precision(18, 2)]
        public decimal SquareMeters { get; set; }

        [Range(1, 20)]
        public int Rooms { get; set; }

        [Range(0, double.MaxValue)]
        [Precision(18, 2)]
        public decimal Price { get; set; }

        [Column(TypeName = "NUMBER(1)")]
        public bool IsAvailable { get; set; } = true;

        public int? OccupiedByTenantId { get; set; }

        [ForeignKey(nameof(OccupiedByTenantId))]
        [JsonIgnore]
        public virtual Tenant? OccupiedByTenant { get; set; }

        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;

        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Photo paths (relative to wwwroot/uploads)
        public List<string> PhotoPaths { get; set; } = new List<string>();
    }
}
