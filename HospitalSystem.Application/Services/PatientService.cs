using HospitalSystem.Application.Common;
using HospitalSystem.Application.DTOs.Patients;
using HospitalSystem.Application.Exceptions;
using HospitalSystem.Application.Interfaces;
using HospitalSystem.Domain.Entities;
using HospitalSystem.Domain.Enums;
using HospitalSystem.Domain.Interfaces;

namespace HospitalSystem.Application.Services;

public class PatientService : IPatientService
{
    private readonly IUnitOfWork _unitOfWork;
    private readonly IPasswordHasher _passwordHasher;

    public PatientService(IUnitOfWork unitOfWork,IPasswordHasher passwordHasher)
    {
        _unitOfWork = unitOfWork;
        _passwordHasher = passwordHasher;

    }
    public async Task<PatientResponse> CreateAsync(CreatePatientRequest request, CancellationToken cancellationToken = default)
    {
        Guid? userId = null;
        string tempPassword = "12345";

        // 1. لو المريض ليه إيميل، هنشوف هل هو موجود قبل كده ولا نكريت ليه أكونت جديد
        if (!string.IsNullOrWhiteSpace(request.Email))
        {
            var users = await _unitOfWork.Users.GetAllAsync(cancellationToken);
            var existingUser = users.FirstOrDefault(u =>
                u.Email != null && u.Email.Equals(request.Email, StringComparison.OrdinalIgnoreCase));

            if (existingUser is not null)
            {
                // لو الأكونت شغال أو مش مريض، نرفض التسجيل
                if (existingUser.IsActive || existingUser.Role != UserRole.Patient)
                    throw new ValidationException("Email is already registered.");

                // لو الأكونت كان ممسوح Soft-Delete، نرجعه ونعمل Update لبياناته
                var patients = await _unitOfWork.Patients.GetAllAsync(cancellationToken);
                var existingPatient = patients.FirstOrDefault(p => p.UserId == existingUser.Id)
                    ?? throw new ValidationException("Email is already registered.");

                existingUser.Activate();
                existingUser.ResetToTemporaryPassword(_passwordHasher.Hash(tempPassword));

                existingPatient.Update(
                    request.FullName,
                    request.DateOfBirth,
                    request.Gender,
                    request.Phone,
                    request.Email,
                    request.Address,
                    request.NationalId,
                    request.BloodType);

                await _unitOfWork.Users.UpdateAsync(existingUser, cancellationToken);
                await _unitOfWork.Patients.UpdateAsync(existingPatient, cancellationToken);
                await _unitOfWork.SaveChangesAsync(cancellationToken);

                return Map(existingPatient);
            }

            // لو الإيميل جديد، هنكريت حساب User جديد
            var user = User.Create(request.Email, _passwordHasher.Hash(tempPassword), UserRole.Patient);
            await _unitOfWork.Users.AddAsync(user, cancellationToken);
            userId = user.Id; // بناخد الـ Id عشان نربطه بالمريض تحت
        }

        // 2. إنشاء المريض الجديد (سواء معاه UserId أو بـ null لو مفيش إيميل)
        var newPatient = Patient.Create(
            request.FullName,
            request.DateOfBirth,
            request.Gender,
            userId,
            request.Phone,
            request.Email,
            request.Address,
            request.NationalId,
            request.BloodType
        );

        await _unitOfWork.Patients.AddAsync(newPatient, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        return Map(newPatient);
    }
    public async Task<PatientResponse> UpdateAsync(Guid id, UpdatePatientRequest request, CancellationToken cancellationToken = default)
    {
        var patient = await _unitOfWork.Patients.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Patient not found.");

        patient.Update(
            request.FullName, request.DateOfBirth, request.Gender,
            request.Phone, request.Email, request.Address,
            request.NationalId, request.BloodType);

        await _unitOfWork.Patients.UpdateAsync(patient, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);
        return Map(patient);
    }

    public async Task<PatientResponse> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var patient = await _unitOfWork.Patients.GetByIdAsync(id, cancellationToken)
            ?? throw new NotFoundException("Patient not found.");
        return Map(patient);
    }

    public async Task<PagedResponse<PatientResponse>> SearchAsync(
        string? query,
        int page = 1,
        int pageSize = 10,
        CancellationToken cancellationToken = default)
    {
        var patients = await _unitOfWork.Patients.GetAllAsync(cancellationToken);
        IEnumerable<Patient> filtered = patients;

        if (!string.IsNullOrWhiteSpace(query))
        {
            query = query.Trim();
            filtered = patients.Where(p =>
                p.FullName.Contains(query, StringComparison.OrdinalIgnoreCase) ||
                p.Phone.Contains(query, StringComparison.OrdinalIgnoreCase) ||
                (p.Email?.Contains(query, StringComparison.OrdinalIgnoreCase) ?? false) ||
                (p.NationalId?.Contains(query, StringComparison.OrdinalIgnoreCase) ?? false));
        }

        return Pagination.Create(filtered.Select(Map), page, pageSize);
    }

    public async Task<PatientResponse> GetByUserIdAsync(Guid userId, CancellationToken cancellationToken = default)
    {
        var patients = await _unitOfWork.Patients.GetAllAsync(cancellationToken);
        var patient = patients.FirstOrDefault(p => p.UserId == userId)
            ?? throw new NotFoundException("Patient profile not found.");
        return Map(patient);
    }

    private static PatientResponse Map(Patient p) =>
        new(p.Id, p.UserId, p.FullName, p.DateOfBirth, p.Gender,
            p.Phone, p.Email, p.Address, p.NationalId, p.BloodType, p.CreatedAt);
}
