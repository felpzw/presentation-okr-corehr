using AutoMapper;
using FluentAssertions;
using MetalGroup.ApplicationService.Tests.Shared.Mapping;
using MetalGroup.ApplicationService.UseCases.Okr;
using MetalGroup.Domain.DTOs.Request.Okr;
using MetalGroup.Domain.Entities;
using MetalGroup.Domain.Enums;
using MetalGroup.Infra.Data.Repositories.Interfaces;
using MetalGroup.Infra.Data.UnitOfWorks.Interfaces;
using Moq;

namespace MetalGroup.ApplicationService.Tests.Okr;

public class GetOkrObjectivesUseCaseTests
{
    private readonly Mock<IOkrUnitOfWork> _mockUow;
    private readonly Mock<IOkrObjectiveRepository> _mockRepository;
    private readonly IMapper _mapper;
    private readonly GetOkrObjectivesUseCase _useCase;

    public GetOkrObjectivesUseCaseTests()
    {
        _mockRepository = new Mock<IOkrObjectiveRepository>();

        _mockUow = new Mock<IOkrUnitOfWork>();
        _mockUow.Setup(u => u.OkrObjectiveRepository).Returns(_mockRepository.Object);

        _mapper = RealMapper.Create();

        _useCase = new GetOkrObjectivesUseCase(_mockUow.Object, _mapper);
    }

    internal static OkrObjective CreateMockObjective(
        OkrObjectiveLevelEnum level = OkrObjectiveLevelEnum.Individual,
        string cycleName = "2026 Q3")
    {
        var objective = new OkrObjective
        {
            Id = Guid.NewGuid(),
            Code = 7,
            IdPlatformCustomer = Guid.NewGuid(),
            IdOkrCycle = Guid.NewGuid(),
            Title = "Aumentar o engajamento",
            Type = OkrObjectiveTypeEnum.Objective,
            Level = level,
            Status = OkrStatusEnum.Active,
            Progress = 62.50m,
            Weight = 100,
            Confidence = OkrConfidenceEnum.AtRisk,
            PeriodType = OkrPeriodTypeEnum.Quarter,
            StartDate = new DateTime(2026, 7, 1),
            EndDate = new DateTime(2026, 9, 30),
            IdUserOfCreation = "user-123",
            OkrCycle = new OkrCycle
            {
                Name = cycleName,
                IdUserOfCreation = "user-123"
            },
            EmployeeOwner = new Employee
            {
                Id = Guid.NewGuid(),
                FirstName = "Ana",
                LastName = "Souza",
                Document = "12345678901",
                EmployeeJobPosition = new EmployeeJobPosition { Name = "Analista de RH" }
            }
        };

        objective.OkrKeyResults =
        [
            new OkrKeyResult
            {
                Id = Guid.NewGuid(),
                Code = 2,
                IdOkrObjective = objective.Id,
                Title = "Elevar o eNPS",
                MetricType = OkrKeyResultMetricTypeEnum.Number,
                StartValue = 0m,
                TargetValue = 50m,
                CurrentValue = 25m,
                Weight = 100,
                Progress = 50.00m,
                Status = OkrStatusEnum.Active,
                IdUserOfCreation = "user-123",
                OkrKeyResultPartialTargets =
                [
                    new OkrKeyResultPartialTarget { MonthNumber = 2, Value = 20m },
                    new OkrKeyResultPartialTarget { MonthNumber = 1, Value = 10m }
                ]
            },
            new OkrKeyResult
            {
                Id = Guid.NewGuid(),
                Code = 1,
                IdOkrObjective = objective.Id,
                Title = "Reduzir o turnover",
                MetricType = OkrKeyResultMetricTypeEnum.Percentage,
                StartValue = 20m,
                TargetValue = 10m,
                CurrentValue = 15m,
                Weight = 100,
                Progress = 50.00m,
                Status = OkrStatusEnum.Active,
                IdUserOfCreation = "user-123"
            }
        ];

        return objective;
    }

    private static FilterOkrObjectiveRequestDTO CreateFilter(string cycle = "2026 Q3")
        => new() { Cycle = cycle };

    [Fact]
    public async Task GetAsync_WhenObjectivesExist_ShouldReturnMappedList()
    {
        _mockRepository
            .Setup(r => r.GetByFilterAsync(It.IsAny<FilterOkrObjectiveRequestDTO>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync([CreateMockObjective()]);

        var result = await _useCase.GetAsync(CreateFilter(), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.Value.Should().HaveCount(1);
        result.Value!.First().Cycle.Should().Be("2026 Q3");
        result.Value!.First().Progress.Should().Be(62.50m);
    }

    [Fact]
    public async Task GetAsync_WhenObjectiveHasOwner_ShouldMapOwnerNameAndRole()
    {
        _mockRepository
            .Setup(r => r.GetByFilterAsync(It.IsAny<FilterOkrObjectiveRequestDTO>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync([CreateMockObjective()]);

        var result = await _useCase.GetAsync(CreateFilter(), CancellationToken.None);

        var owner = result.Value!.First().Owner;

        owner.Should().NotBeNull();
        owner!.Name.Should().Be("Ana Souza");
        owner.Role.Should().Be("Analista de RH");
    }

    [Fact]
    public async Task GetAsync_WhenObjectiveHasKeyResults_ShouldOrderThemByCode()
    {
        _mockRepository
            .Setup(r => r.GetByFilterAsync(It.IsAny<FilterOkrObjectiveRequestDTO>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync([CreateMockObjective()]);

        var result = await _useCase.GetAsync(CreateFilter(), CancellationToken.None);

        var keyResults = result.Value!.First().KeyResults;

        keyResults.Should().HaveCount(2);
        keyResults.Select(keyResult => keyResult.Code).Should().ContainInOrder(1, 2);
    }

    [Fact]
    public async Task GetAsync_WhenKeyResultHasPartialTargets_ShouldOrderThemByMonth()
    {
        _mockRepository
            .Setup(r => r.GetByFilterAsync(It.IsAny<FilterOkrObjectiveRequestDTO>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync([CreateMockObjective()]);

        var result = await _useCase.GetAsync(CreateFilter(), CancellationToken.None);

        var partialTargets = result.Value!.First().KeyResults.Single(keyResult => keyResult.Code == 2).PartialTargets;

        partialTargets.Should().ContainInOrder(10m, 20m);
    }

    [Fact]
    public async Task GetAsync_WhenNoObjectives_ShouldReturnEmptyList()
    {
        _mockRepository
            .Setup(r => r.GetByFilterAsync(It.IsAny<FilterOkrObjectiveRequestDTO>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync([]);

        var result = await _useCase.GetAsync(CreateFilter(), CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.Value.Should().BeEmpty();
    }

    [Fact]
    public async Task GetAsync_ShouldForwardFilterToRepository()
    {
        var filter = new FilterOkrObjectiveRequestDTO
        {
            Cycle = "2026",
            Level = OkrObjectiveLevelEnum.Team,
            IdCompanyArea = Guid.NewGuid()
        };

        _mockRepository
            .Setup(r => r.GetByFilterAsync(It.IsAny<FilterOkrObjectiveRequestDTO>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync([]);

        await _useCase.GetAsync(filter, CancellationToken.None);

        _mockRepository.Verify(r => r.GetByFilterAsync(filter, It.IsAny<CancellationToken>()), Times.Once);
    }
}
