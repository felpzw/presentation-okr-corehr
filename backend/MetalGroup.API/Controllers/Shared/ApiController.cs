using System.Net;
using System.Security.Claims;
using MetalGroup.Infra.CrossCutting.Constants;
using MetalGroup.Infra.CrossCutting.CurrentUserContexts;
using MetalGroup.Infra.CrossCutting.Results;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.Mvc.Filters;

namespace MetalGroup.API.Controllers.Shared;

[ApiController]
public abstract class ApiController(CurrentUserContext currentUserContext) : ControllerBase, IActionFilter
{
    [NonAction]
    public void OnActionExecuting(ActionExecutingContext context)
    {
        if (User?.Identity?.IsAuthenticated == true)
        {
            currentUserContext.UserId = GetUserId();
            currentUserContext.IdPlatformCustomer = GetIdPlatformCustomer();
            currentUserContext.Roles = GetRoles();
            currentUserContext.IdEmployee = GetIdEmployee();
            currentUserContext.IdAspNetUsersData = GetIdAspNetUsersData();
            currentUserContext.IsImpersonated = GetIsImpersonated();
            currentUserContext.ImpersonationRequestId = GetImpersonationRequestId();
        }
    }

    [NonAction]
    public void OnActionExecuted(ActionExecutedContext context)
    {
    }

    protected IActionResult ResponseProblem(ICollection<Error> errors)
    {
        var firstError = errors.FirstOrDefault()!;

        var result = new
        {
            Errors = errors.Select(x => x.Message).ToList(),
            firstError.StatusCode,
            Success = false,
            firstError.Tag,
        };

        return base.StatusCode((int)firstError.StatusCode, result);
    }

    protected IActionResult ResponseOk(object? result) =>
        Ok(result);

    protected IActionResult ResponseCreated(object data) =>
         base.StatusCode((int)HttpStatusCode.Created, data);

    protected IActionResult ManageResponseOK<T>(Result<T> result)
    {
        if (!result.IsSuccess)
            return ResponseProblem(result.Errors!);

        return ResponseOk(result);
    }

    protected IActionResult ManageResponseCreated<T>(Result<T> result)
    {
        if (!result.IsSuccess)
            return ResponseProblem(result.Errors!);

        return ResponseCreated(result);
    }

    protected IActionResult ManageResponseNoContent<T>(Result<T> result)
    {
        if (!result.IsSuccess)
            return ResponseProblem(result.Errors!);

        return base.StatusCode((int)HttpStatusCode.NoContent);
    }

    protected Guid? GetIdAspNetUsersData()
    {
        if (User != null && User.Claims != null)
        {
            var id = GetClaimsByType(TokenClaimTypes.IdAspNetUsersData).FirstOrDefault();
            return Guid.TryParse(id, out var guid) ? guid : null;
        }
        return null;
    }

    protected Guid? GetIdEmployee()
    {
        if (User != null && User.Claims != null)
        {
            var id = GetClaimsByType(TokenClaimTypes.IdEmployee).FirstOrDefault();
            return Guid.TryParse(id, out var guid) ? guid : null;
        }
        return null;
    }

    protected string GetUserId()
    {
        if (User != null && User.Claims != null)
            return GetClaimsByType(TokenClaimTypes.Id).FirstOrDefault() ?? string.Empty;

        return string.Empty;
    }

    protected Guid? GetIdPlatformCustomer()
    {
        if (User != null && User.Claims != null)
        {
            var id = GetClaimsByType(TokenClaimTypes.IdPlatformCustomer).FirstOrDefault();
            return Guid.TryParse(id, out var guid) ? guid : null;
        }
        return null;
    }

    protected List<string> GetRoles()
    {
        if (User != null && User.Claims != null)
            return [.. GetClaimsByType(ClaimTypes.Role)];

        return [];
    }

    protected bool GetIsImpersonated() => GetClaimsByType(TokenClaimTypes.IsImpersonated).FirstOrDefault() == "true";

    protected Guid? GetImpersonationRequestId()
    {
        var impersonationRequestIdRaw = GetClaimsByType(TokenClaimTypes.ImpersonationRequestId).FirstOrDefault();

        return Guid.TryParse(impersonationRequestIdRaw, out var impReqId) ? impReqId : null;
    }

    private IEnumerable<string> GetClaimsByType(string type) => User.Claims.Where(c => c.Type == type).Select(x => x.Value);
}
