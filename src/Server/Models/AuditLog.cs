using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace ApartmentManagement.Models
{
    public class AuditLog
    {
        [Key]
        public int Id { get; set; }

        [Required]
        public int UserId { get; set; }

        [ForeignKey(nameof(UserId))]
        [JsonIgnore]
        public virtual User User { get; set; } = null!;

        [Required]
        public AuditAction Action { get; set; }

        [Required]
        [MaxLength(100)]
        public string EntityType { get; set; } = string.Empty;

        [Required]
        public string EntityId { get; set; } = string.Empty; // Can be int or string

        [Required]
        public DateTime Timestamp { get; set; } = DateTime.UtcNow;

        // JSON stored as string in Oracle
        public string? OldValues { get; set; }

        public string? NewValues { get; set; }

        [NotMapped]
        public JsonDocument? OldValuesObject =>
            string.IsNullOrEmpty(OldValues) ? null : JsonDocument.Parse(OldValues);

        [NotMapped]
        public JsonDocument? NewValuesObject =>
            string.IsNullOrEmpty(NewValues) ? null : JsonDocument.Parse(NewValues);
    }
}
