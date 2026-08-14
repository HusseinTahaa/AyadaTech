using System.ComponentModel.DataAnnotations;

namespace HospitalSystem.Application.DTOs.Departments;

public record CreateDepartmentRequest(
    [RegularExpression(@"^[\u0600-\u06FFa-zA-Z\s]+$", ErrorMessage = "Full Name cannot contain numbers or special characters.")]
    [StringLength(100)]
    string Name, string? Description);

public record UpdateDepartmentRequest(
    [RegularExpression(@"^[\u0600-\u06FFa-zA-Z\s]+$", ErrorMessage = "Full Name cannot contain numbers or special characters.")]
    [StringLength(100)]
    string Name, string? Description);

public record DepartmentResponse(Guid Id, string Name, string? Description, bool IsActive);
