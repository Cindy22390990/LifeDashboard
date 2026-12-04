using LifeDashboard.Application.Interfaces.Security;
using LifeDashboard.Application.Models.DTOs.Auth;
using LifeDashboard.Application.Registration;
using LifeDashboard.Application.Repositories.Interfaces;
using LifeDashboard.Application.Services.Interfaces;


namespace LifeDashboard.Application.Services;


// ============================================
// Authentication Service
// 負責:
// 1. 委派註冊 workflow
// 2. 驗證帳號密碼
// 3. 呼叫 JWT Token Generator
// 不負責:
// - HTTP Request
// - Controller 回傳格式
// 這些交給 API 層
// ============================================

public class AuthService : IAuthService
{

    private readonly IUserRepository _userRepository;

    private readonly IPasswordHasher _passwordHasher;

    private readonly ITokenGenerator _tokenGenerator;
    private readonly IRegisterUserWorkflow _registerUserWorkflow;



    public AuthService(
        IUserRepository userRepository,
        IPasswordHasher passwordHasher,
        ITokenGenerator tokenGenerator,
        IRegisterUserWorkflow registerUserWorkflow)
    {
        _userRepository = userRepository;
        _passwordHasher = passwordHasher;
        _tokenGenerator = tokenGenerator;
        _registerUserWorkflow = registerUserWorkflow;
    }

    // ============================================
    // 使用者註冊
    // 流程:
    // Request
    // ↓
    // 檢查帳號
    // ↓
    // Password Hash
    // ↓
    // 建立 User Entity
    // ↓
    // 存入 Database
    //
    // ============================================
    public async Task RegisterAsync(
        RegisterRequest request)
    {
        await _registerUserWorkflow.RegisterAsync(request);
    }




    // ============================================
    // 使用者登入
    // 流程:
    // Username
    // ↓
    // 找 User
    // ↓
    // 驗證 Hash
    // ↓
    // 產生 JWT
    // ============================================
    public async Task<LoginResponse> LoginAsync(
    LoginRequest request)
    {

        var user =
            await _userRepository
                .GetByUsernameAsync(
                    request.Username);



        if(user == null)
        {
            throw new UnauthorizedAccessException(
                "帳號或密碼錯誤");
        }



        var valid =
            _passwordHasher.Verify(
                request.Password,
                user.PasswordHash);



        if(!valid)
        {
            throw new UnauthorizedAccessException(
                "帳號或密碼錯誤");
        }

        var token =
            _tokenGenerator
            .GenerateToken(user);


         return new LoginResponse
        {
            Token = token,
            Username = user.Username
        };

    }

}