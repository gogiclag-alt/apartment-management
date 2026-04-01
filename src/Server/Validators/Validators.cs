using FluentValidation;
using ApartmentManagement.Models.DTOs;

namespace ApartmentManagement.Validators
{
    public class RegisterDtoValidator : AbstractValidator<RegisterDto>
    {
        public RegisterDtoValidator()
        {
            RuleFor(x => x.Username)
                .NotEmpty().WithMessage("Username is required")
                .MinimumLength(3).WithMessage("Username must be at least 3 characters")
                .MaximumLength(100);

            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email is required")
                .EmailAddress().WithMessage("Invalid email format")
                .MaximumLength(200);

            RuleFor(x => x.Password)
                .NotEmpty().WithMessage("Password is required")
                .MinimumLength(6).WithMessage("Password must be at least 6 characters")
                .MaximumLength(100);
        }
    }

    public class LoginDtoValidator : AbstractValidator<LoginDto>
    {
        public LoginDtoValidator()
        {
            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email is required")
                .EmailAddress().WithMessage("Invalid email format")
                .MaximumLength(200);

            RuleFor(x => x.Password)
                .NotEmpty().WithMessage("Password is required");
        }
    }

    public class CreateApartmentDtoValidator : AbstractValidator<CreateApartmentDto>
    {
        public CreateApartmentDtoValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Name is required")
                .MaximumLength(200);

            RuleFor(x => x.Address)
                .NotEmpty().WithMessage("Address is required")
                .MaximumLength(500);

            RuleFor(x => x.City)
                .NotEmpty().WithMessage("City is required")
                .MaximumLength(100);

            RuleFor(x => x.SquareMeters)
                .GreaterThanOrEqualTo(1).WithMessage("Square meters must be greater than 0");

            RuleFor(x => x.Rooms)
                .GreaterThanOrEqualTo(1).WithMessage("Rooms must be at least 1")
                .LessThanOrEqualTo(20).WithMessage("Rooms cannot exceed 20");

            RuleFor(x => x.Price)
                .GreaterThanOrEqualTo(0).WithMessage("Price cannot be negative");
        }
    }

    public class UpdateApartmentDtoValidator : AbstractValidator<UpdateApartmentDto>
    {
        public UpdateApartmentDtoValidator()
        {
            RuleFor(x => x.Name)
                .NotEmpty().WithMessage("Name is required")
                .MaximumLength(200);

            RuleFor(x => x.Address)
                .NotEmpty().WithMessage("Address is required")
                .MaximumLength(500);

            RuleFor(x => x.City)
                .NotEmpty().WithMessage("City is required")
                .MaximumLength(100);

            RuleFor(x => x.SquareMeters)
                .GreaterThanOrEqualTo(1).WithMessage("Square meters must be greater than 0");

            RuleFor(x => x.Rooms)
                .GreaterThanOrEqualTo(1).WithMessage("Rooms must be at least 1")
                .LessThanOrEqualTo(20).WithMessage("Rooms cannot exceed 20");

            RuleFor(x => x.Price)
                .GreaterThanOrEqualTo(0).WithMessage("Price cannot be negative");
        }
    }

    public class CreateTenantDtoValidator : AbstractValidator<CreateTenantDto>
    {
        public CreateTenantDtoValidator()
        {
            RuleFor(x => x.FirstName)
                .NotEmpty().WithMessage("First name is required")
                .MaximumLength(100);

            RuleFor(x => x.LastName)
                .NotEmpty().WithMessage("Last name is required")
                .MaximumLength(100);

            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email is required")
                .EmailAddress().WithMessage("Invalid email format")
                .MaximumLength(200);

            RuleFor(x => x.Phone)
                .NotEmpty().WithMessage("Phone is required")
                .MaximumLength(50);

            RuleFor(x => x.LeaseStart)
                .NotEmpty().WithMessage("Lease start date is required");

            RuleFor(x => x.LeaseEnd)
                .NotEmpty().WithMessage("Lease end date is required")
                .GreaterThan(x => x.LeaseStart).WithMessage("Lease end must be after start date");

            RuleFor(x => x.ApartmentId)
                .GreaterThan(0).WithMessage("Apartment ID must be greater than 0");
        }
    }

    public class UpdateTenantDtoValidator : AbstractValidator<UpdateTenantDto>
    {
        public UpdateTenantDtoValidator()
        {
            RuleFor(x => x.FirstName)
                .NotEmpty().WithMessage("First name is required")
                .MaximumLength(100);

            RuleFor(x => x.LastName)
                .NotEmpty().WithMessage("Last name is required")
                .MaximumLength(100);

            RuleFor(x => x.Email)
                .NotEmpty().WithMessage("Email is required")
                .EmailAddress().WithMessage("Invalid email format")
                .MaximumLength(200);

            RuleFor(x => x.Phone)
                .NotEmpty().WithMessage("Phone is required")
                .MaximumLength(50);

            RuleFor(x => x.LeaseStart)
                .NotEmpty().WithMessage("Lease start date is required");

            RuleFor(x => x.LeaseEnd)
                .NotEmpty().WithMessage("Lease end date is required")
                .GreaterThan(x => x.LeaseStart).WithMessage("Lease end must be after start date");

            RuleFor(x => x.ApartmentId)
                .GreaterThan(0).WithMessage("Apartment ID must be greater than 0");
        }
    }
}
