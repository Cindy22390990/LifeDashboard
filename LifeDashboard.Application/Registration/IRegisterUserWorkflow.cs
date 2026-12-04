using LifeDashboard.Application.Models.DTOs.Auth;

namespace LifeDashboard.Application.Registration;

public interface IRegisterUserWorkflow
{
    Task RegisterAsync(RegisterRequest request);
}
