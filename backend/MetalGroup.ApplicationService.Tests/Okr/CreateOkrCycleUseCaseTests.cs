using AutoMapper;
using FluentAssertions;
using MetalGroup.ApplicationService.Tests.Shared.Mapping;
using MetalGroup.ApplicationService.UseCases.Okr;
using MetalGroup.Domain.DTOs.Request.Okr;
using MetalGroup.Domain.Entities;
using MetalGroup.Domain.Enums;
using MetalGroup.Infra.CrossCutting.CurrentUserContexts;
using MetalGroup.Infra.CrossCutting.Results.Okr;
using MetalGroup.Infra.Data.Repositories.Interfaces;
using MetalGroup.Infra.Data.UnitOfWorks.Interfaces;
using Moq;

namespace MetalGroup.ApplicationService.Tests.Okr;

public class CreateOkrCycleUseCaseTests
{
    private readonly Mock<IOkrUnitOfWork> _mockUow;
    private readonly Mock<IOkrCycleRepository> _mockRepository;
    private readonly CurrentUserContext _currentUserContext;
    private readonly IMapper _mapper;
    private readonly CreateOkrCycleUseCase _useCase;

    private static readonly Guid PlatformCustomerId = Guid.NewGuid();

    public CreateOkrCycleUseCaseTests()
    {
        _mockRepository = new Mock<IOkrCycleRepository>();
        _mockRepository
            .Setup(r => r.CreateAsync(It.IsAny<OkrCycle>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((OkrCycle cycle, CancellationToken _) => cycle);

        _mockUow = new Mock<IOkrUnitOfWork>();
        _mockUow.Setup(u => u.OkrCycleRepository).Returns(_mockRepository.Object);

        _currentUserContext = new CurrentUserContext
        {
            UserId = "user-123",
            IdPlatformCustomer = PlatformCustomerId
        };

        _mapper = RealMapper.Create();

        _useCase = new CreateOkrCycleUseCase(_currentUserContext, _mockUow.Object, _mapper);
    }

    private static CreateOkrCycleRequestDTO CreateRequest(string name = "2026 Q3", DateTime? startDate = null, DateTime? endDate = null)
        => new()
        {
            Name = name,
            StartDate = startDate ?? new DateTime(2026, 7, 1),
            EndDate = endDate ?? new DateTime(2026, 9, 30)
        };

    [Fact]
    public async Task CreateAsync_WhenRequestIsValid_ShouldCreateOpenCycle()
    {
        _mockRepository
            .Setup(r => r.GetByNameAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((OkrCycle?)null);

        var result = await _useCase.CreateAsync(CreateRequest(), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.Value!.Name.Should().Be("2026 Q3");
        result.Value!.Status.Should().Be(OkrCycleStatusEnum.Open);

        _mockRepository.Verify(r => r.CreateAsync(
            It.Is<OkrCycle>(c => c.IdPlatformCustomer == PlatformCustomerId && c.Status == OkrCycleStatusEnum.Open),
            It.IsAny<CancellationToken>()), Times.Once);
        _mockUow.Verify(u => u.CommitAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    [Fact]
    public async Task CreateAsync_WhenNameHasSurroundingSpaces_ShouldPersistTrimmedName()
    {
        _mockRepository
            .Setup(r => r.GetByNameAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((OkrCycle?)null);

        var result = await _useCase.CreateAsync(CreateRequest("  2026 Q4  "), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.Value!.Name.Should().Be("2026 Q4");
    }

    [Fact]
    public async Task CreateAsync_WhenNameIsBlank_ShouldReturnNameRequired()
    {
        var result = await _useCase.CreateAsync(CreateRequest("   "), CancellationToken.None);

        result.IsFailure.Should().BeTrue();
        result.Errors.Should().Contain(OkrErrors.OKR_CYCLE_NAME_REQUIRED);
        _mockRepository.Verify(r => r.CreateAsync(It.IsAny<OkrCycle>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Theory]
    [InlineData(true, false)]
    [InlineData(false, true)]
    [InlineData(true, true)]
    public async Task CreateAsync_WhenPeriodIsNotInformed_ShouldReturnPeriodRequired(bool omitStartDate, bool omitEndDate)
    {
        var request = CreateRequest(
            startDate: omitStartDate ? default(DateTime) : new DateTime(2026, 7, 1),
            endDate: omitEndDate ? default(DateTime) : new DateTime(2026, 9, 30));

        var result = await _useCase.CreateAsync(request, CancellationToken.None);

        result.IsFailure.Should().BeTrue();
        result.Errors.Should().Contain(OkrErrors.OKR_CYCLE_PERIOD_REQUIRED);
        _mockRepository.Verify(r => r.CreateAsync(It.IsAny<OkrCycle>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task CreateAsync_WhenEndDateIsBeforeStartDate_ShouldReturnInvalidPeriod()
    {
        var request = CreateRequest(startDate: new DateTime(2026, 9, 30), endDate: new DateTime(2026, 7, 1));

        var result = await _useCase.CreateAsync(request, CancellationToken.None);

        result.IsFailure.Should().BeTrue();
        result.Errors.Should().Contain(OkrErrors.OKR_CYCLE_INVALID_PERIOD);
    }

    [Fact]
    public async Task CreateAsync_WhenNameAlreadyExists_ShouldReturnNameAlreadyExists()
    {
        _mockRepository
            .Setup(r => r.GetByNameAsync(It.IsAny<string>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync(new OkrCycle { Name = "2026 Q3", IdUserOfCreation = "user-123" });

        var result = await _useCase.CreateAsync(CreateRequest(), CancellationToken.None);

        result.IsFailure.Should().BeTrue();
        result.Errors.Should().Contain(OkrErrors.OKR_CYCLE_NAME_ALREADY_EXISTS);
        _mockRepository.Verify(r => r.CreateAsync(It.IsAny<OkrCycle>(), It.IsAny<CancellationToken>()), Times.Never);
    }

    [Fact]
    public async Task CreateAsync_WhenUserHasNoPlatformCustomer_ShouldReturnNoPermission()
    {
        _currentUserContext.IdPlatformCustomer = null;

        var result = await _useCase.CreateAsync(CreateRequest(), CancellationToken.None);

        result.IsFailure.Should().BeTrue();
        result.Errors.Should().Contain(OkrErrors.NO_PERMISSION);
        _mockRepository.Verify(r => r.CreateAsync(It.IsAny<OkrCycle>(), It.IsAny<CancellationToken>()), Times.Never);
    }
}
