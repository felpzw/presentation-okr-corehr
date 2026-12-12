using AutoMapper;
using FluentAssertions;
using MetalGroup.ApplicationService.Tests.Shared.Mapping;
using MetalGroup.ApplicationService.UseCases.Okr;
using MetalGroup.Domain.Entities;
using MetalGroup.Domain.Enums;
using MetalGroup.Infra.Data.Repositories.Interfaces;
using MetalGroup.Infra.Data.UnitOfWorks.Interfaces;
using Moq;

namespace MetalGroup.ApplicationService.Tests.Okr;

public class GetOkrCyclesUseCaseTests
{
    private readonly Mock<IOkrUnitOfWork> _mockUow;
    private readonly Mock<IOkrCycleRepository> _mockRepository;
    private readonly IMapper _mapper;
    private readonly GetOkrCyclesUseCase _useCase;

    public GetOkrCyclesUseCaseTests()
    {
        _mockRepository = new Mock<IOkrCycleRepository>();

        _mockUow = new Mock<IOkrUnitOfWork>();
        _mockUow.Setup(u => u.OkrCycleRepository).Returns(_mockRepository.Object);

        _mapper = RealMapper.Create();

        _useCase = new GetOkrCyclesUseCase(_mockUow.Object, _mapper);
    }

    private static OkrCycle CreateMockCycle(string name = "2026 Q3")
        => new()
        {
            Id = Guid.NewGuid(),
            Code = 1,
            IdPlatformCustomer = Guid.NewGuid(),
            Name = name,
            StartDate = new DateTime(2026, 7, 1),
            EndDate = new DateTime(2026, 9, 30),
            Status = OkrCycleStatusEnum.Open,
            IdUserOfCreation = "user-123"
        };

    [Fact]
    public async Task GetAsync_WhenCyclesExist_ShouldReturnMappedList()
    {
        _mockRepository
            .Setup(r => r.GetAllAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync([CreateMockCycle(), CreateMockCycle("2026")]);

        var result = await _useCase.GetAsync(CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.Value.Should().HaveCount(2);
        result.Value!.First().Name.Should().Be("2026 Q3");
        result.Value!.First().Status.Should().Be(OkrCycleStatusEnum.Open);
    }

    [Fact]
    public async Task GetAsync_WhenNoCycles_ShouldReturnEmptyList()
    {
        _mockRepository
            .Setup(r => r.GetAllAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync([]);

        var result = await _useCase.GetAsync(CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.Value.Should().BeEmpty();
    }
}
