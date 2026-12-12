using System.Net.Mime;
using MetalGroup.API.Attributes;
using MetalGroup.API.Controllers.Shared;
using MetalGroup.ApplicationService.Interfaces.Okr;
using MetalGroup.Domain.DTOs.Request.Okr;
using MetalGroup.Domain.DTOs.Response.Okr;
using MetalGroup.Infra.CrossCutting.CurrentUserContexts;
using MetalGroup.Infra.CrossCutting.Results;
using MetalGroup.Infra.CrossCutting.Roles;
using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;

namespace MetalGroup.API.Controllers.v1;

[ApiController]
[Route("api/v1/[controller]")]
[Consumes(MediaTypeNames.Application.Json)]
public class OkrController(CurrentUserContext currentUserContext) : ApiController(currentUserContext)
{
    private const string CreateCycleRoles = $"{AppRoles.PlatformManagerAdmin},{AppRoles.CustomerManager},{AppRoles.CustomerHrManager},{AppRoles.CustomerHrLeader},{AppRoles.CustomerHrAnalyst}";
    private const string ReadRoles = $"{AppRoles.PlatformManagerAdmin},{AppRoles.CustomerManager},{AppRoles.CustomerHrManager},{AppRoles.CustomerHrLeader},{AppRoles.CustomerHrAnalyst},{AppRoles.CustomerEmployeeLeader},{AppRoles.CustomerEmployee}";

    /// <summary>
    /// List the goal cycles available for the current platform customer
    /// </summary>
    /// <response code="200">OK - Returns the list of goal cycles</response>
    /// <response code="403">Forbidden - If user doesn't have permission</response>
    /// <response code="500">Internal Server Error</response>
    [CustomResponse(StatusCodes.Status200OK, typeof(Result<IReadOnlyList<GetOkrCycleResponseDTO>>))]
    [CustomResponse(StatusCodes.Status403Forbidden)]
    [CustomResponse(StatusCodes.Status500InternalServerError)]
    [Authorize(Roles = ReadRoles)]
    [HttpGet("cycles")]
    public async Task<IActionResult> GetCyclesAsync(
        [FromServices] IGetOkrCyclesUseCase useCase,
        CancellationToken cancellationToken) => ManageResponseOK(await useCase.GetAsync(cancellationToken));

    /// <summary>
    /// Create a goal cycle
    /// </summary>
    /// <response code="201">Created - Returns the created goal cycle</response>
    /// <response code="400">Bad Request - If the request data is invalid or the cycle name is already in use</response>
    /// <response code="403">Forbidden - If user doesn't have permission</response>
    /// <response code="500">Internal Server Error</response>
    [CustomResponse(StatusCodes.Status201Created, typeof(Result<GetOkrCycleResponseDTO>))]
    [CustomResponse(StatusCodes.Status400BadRequest)]
    [CustomResponse(StatusCodes.Status403Forbidden)]
    [CustomResponse(StatusCodes.Status500InternalServerError)]
    [Authorize(Roles = CreateCycleRoles)]
    [HttpPost("cycles")]
    public async Task<IActionResult> PostCycleAsync(
        [FromServices] ICreateOkrCycleUseCase useCase,
        [FromBody] CreateOkrCycleRequestDTO request,
        CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();

        var result = await useCase.CreateAsync(request, cancellationToken);

        return ManageResponseCreated(result);
    }

    /// <summary>
    /// List the objectives of a goal cycle, optionally filtered by level, owner, team or company
    /// </summary>
    /// <response code="200">OK - Returns the list of objectives with their nested key results</response>
    /// <response code="400">Bad Request - If the request data is invalid</response>
    /// <response code="403">Forbidden - If user doesn't have permission</response>
    /// <response code="500">Internal Server Error</response>
    [CustomResponse(StatusCodes.Status200OK, typeof(Result<IReadOnlyList<GetOkrObjectiveResponseDTO>>))]
    [CustomResponse(StatusCodes.Status400BadRequest)]
    [CustomResponse(StatusCodes.Status403Forbidden)]
    [CustomResponse(StatusCodes.Status500InternalServerError)]
    [Authorize(Roles = ReadRoles)]
    [HttpGet]
    public async Task<IActionResult> GetListAsync(
        [FromServices] IGetOkrObjectivesUseCase useCase,
        [FromQuery] FilterOkrObjectiveRequestDTO filter,
        CancellationToken cancellationToken) => ManageResponseOK(await useCase.GetAsync(filter, cancellationToken));

    /// <summary>
    /// Get an objective by id
    /// </summary>
    /// <response code="200">OK - Returns the objective with its nested key results</response>
    /// <response code="403">Forbidden - If user doesn't have permission</response>
    /// <response code="404">Not Found - If objective not found</response>
    /// <response code="500">Internal Server Error</response>
    [CustomResponse(StatusCodes.Status200OK, typeof(Result<GetOkrObjectiveResponseDTO>))]
    [CustomResponse(StatusCodes.Status403Forbidden)]
    [CustomResponse(StatusCodes.Status404NotFound)]
    [CustomResponse(StatusCodes.Status500InternalServerError)]
    [Authorize(Roles = ReadRoles)]
    [HttpGet("{id:guid}")]
    public async Task<IActionResult> GetAsync(
        [FromServices] IGetOkrObjectiveUseCase useCase,
        [FromRoute] Guid id,
        CancellationToken cancellationToken)
    {
        cancellationToken.ThrowIfCancellationRequested();

        var result = await useCase.GetByIdAsync(id, cancellationToken);

        return ManageResponseOK(result);
    }
}
