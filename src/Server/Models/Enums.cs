using System;
using System.ComponentModel.DataAnnotations;
using System.ComponentModel.DataAnnotations.Schema;
using System.Text.Json.Serialization;

namespace ApartmentManagement.Models
{
    public enum UserRole
    {
        Admin,
        Manager,
        Tenant
    }

    public enum AuditAction
    {
        Create,
        Update,
        Delete
    }
}
