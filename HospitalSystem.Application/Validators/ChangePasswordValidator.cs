using FluentValidation;
using HospitalSystem.Application.DTOs.Auth;
using System;
using System.Collections.Generic;
using System.Text;

namespace HospitalSystem.Application.Validators
{
    public class ChangePasswordValidator : AbstractValidator<ChangePasswordRequest>
    {
        public ChangePasswordValidator()
        {
            RuleFor(x => x.UserId).NotEmpty();

            RuleFor(x => x.NewPassword)
                .NotEmpty()
                .MinimumLength(6);
        }
    }
}
