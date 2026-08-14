using HospitalSystem.Domain.Enums;
using System.ComponentModel.DataAnnotations;

namespace HospitalSystem.Application.DTOs.Patients;

public record CreatePatientRequest(
 [Required(ErrorMessage = "Full Name is required.")]
    [RegularExpression(@"^[\u0600-\u06FFa-zA-Z\s]+$", ErrorMessage = "Full Name cannot contain numbers or special characters.")]
    [StringLength(100)]
    string FullName,

    [Required(ErrorMessage = "Date of Birth is required.")]
    DateTime DateOfBirth,

    [Required(ErrorMessage = "Gender is required.")]
    Gender Gender, 

    [Required(ErrorMessage = "Phone number is required.")]
    [RegularExpression(@"^01[0125][0-9]{8}$", ErrorMessage = "Phone number must be exactly 11 digits and start with 010, 011, 012, or 015.")]
    string Phone,

    [EmailAddress(ErrorMessage = "Invalid email format.")]
    string? Email,

    [StringLength(200, ErrorMessage = "Address cannot exceed 200 characters.")]
    string? Address,

   [RegularExpression(@"^[23]\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(0[1-9]|[12]\d|3[0-5]|88)\d{5}$",ErrorMessage = "Invalid Egyptian National ID format.")]
[StringLength(14, MinimumLength = 14, ErrorMessage = "National ID must be exactly 14 digits.")]
string? NationalId,

    [RegularExpression(@"^(A|B|AB|O)[+-]$", ErrorMessage = "Invalid Blood Type (e.g., A+, O-).")]
    [StringLength(3)]
    string? BloodType);

public record UpdatePatientRequest(
    [Required(ErrorMessage = "Full Name is required.")]
    [RegularExpression(@"^[\u0600-\u06FFa-zA-Z\s]+$", ErrorMessage = "Full Name cannot contain numbers or special characters.")]
    [StringLength(100)]
    string FullName,

    [Required(ErrorMessage = "Date of Birth is required.")]
    DateTime DateOfBirth,
    [EmailAddress(ErrorMessage = "Invalid email format.")]
    string? Email,


    [Required(ErrorMessage = "Gender is required.")]
    Gender Gender, 

    [Required(ErrorMessage = "Phone number is required.")]
    [RegularExpression(@"^01[0125][0-9]{8}$", ErrorMessage = "Phone number must be exactly 11 digits and start with 010, 011, 012, or 015.")]
    string Phone,
    [StringLength(200, ErrorMessage = "Address cannot exceed 200 characters.")]
    string? Address,

    [RegularExpression(@"^[23]\d{2}(0[1-9]|1[0-2])(0[1-9]|[12]\d|3[01])(0[1-9]|[12]\d|3[0-5]|88)\d{5}$", ErrorMessage = "Invalid Egyptian National ID format.")]
    [StringLength(14, MinimumLength = 14, ErrorMessage = "National ID must be exactly 14 digits.")]
    string? NationalId,

    [RegularExpression(@"^(A|B|AB|O)[+-]$", ErrorMessage = "Invalid Blood Type (e.g., A+, O-).")]
    [StringLength(3)]
    string? BloodType);

public record PatientResponse(
    Guid Id,
    Guid? UserId,
    string FullName,
    DateTime DateOfBirth,
    Gender Gender,
    string Phone,
    string? Email,
    string? Address,
    string? NationalId,
    string? BloodType,
    DateTime CreatedAt);

