using LifeDashboard.Application.Interfaces;
using LifeDashboard.Application.Interfaces.Security;
using LifeDashboard.Application.Models.DTOs.Auth;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Domain.Entities;

namespace LifeDashboard.Application.Registration;

public sealed class RegisterUserWorkflow : IRegisterUserWorkflow
{
    private readonly IUserRepository _userRepository;
    private readonly IUserOnboardingRepository _onboardingRepository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IPasswordHasher _passwordHasher;

    public RegisterUserWorkflow(
        IUserRepository userRepository,
        IUserOnboardingRepository onboardingRepository,
        IUnitOfWork unitOfWork,
        IPasswordHasher passwordHasher)
    {
        _userRepository = userRepository;
        _onboardingRepository = onboardingRepository;
        _unitOfWork = unitOfWork;
        _passwordHasher = passwordHasher;
    }

    public async Task RegisterAsync(RegisterRequest request)
    {
        var existingUser = await _userRepository.GetByUsernameAsync(request.Username);
        if (existingUser is not null)
        {
            throw new InvalidOperationException("帳號已存在");
        }

        var user = new User(
            request.Username,
            _passwordHasher.Hash(request.Password));
        var onboarding = new UserOnboarding(user.Id);

        await _unitOfWork.BeginTransactionAsync();
        try
        {
            await _userRepository.AddAsync(user);
            await _onboardingRepository.SaveAsync(
                onboarding,
                CancellationToken.None);
            await _unitOfWork.CommitAsync();
        }
        catch
        {
            await _unitOfWork.RollbackAsync();
            throw;
        }
    }
}
