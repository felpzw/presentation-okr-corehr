using AutoMapper;
using FluentAssertions;
using MetalGroup.ApplicationService.Tests.Shared.Mapping;
using MetalGroup.ApplicationService.UseCases.Okr;
using MetalGroup.Domain.Entities;
using MetalGroup.Infra.CrossCutting.Results.Okr;
using MetalGroup.Infra.Data.Repositories.Interfaces;
using MetalGroup.Infra.Data.UnitOfWorks.Interfaces;
using Moq;

namespace MetalGroup.ApplicationService.Tests.Okr;

public class GetOkrObjectiveUseCaseTests
{
    private readonly Mock<IOkrUnitOfWork> _mockUow;
    private readonly Mock<IOkrObjectiveRepository> _mockRepository;
    private readonly IMapper _mapper;
    private readonly GetOkrObjectiveUseCase _useCase;

    public GetOkrObjectiveUseCaseTests()
    {
        _mockRepository = new Mock<IOkrObjectiveRepository>();

        _mockUow = new Mock<IOkrUnitOfWork>();
        _mockUow.Setup(u => u.OkrObjectiveRepository).Returns(_mockRepository.Object);

        _mapper = RealMapper.Create();

        _useCase = new GetOkrObjectiveUseCase(_mockUow.Object, _mapper);
    }

    [Fact]
    public async Task GetByIdAsync_WhenObjectiveExists_ShouldReturnMappedObjective()
    {
        var objective = GetOkrObjectivesUseCaseTests.CreateMockObjective();

        _mockRepository
            .Setup(r => r.GetByIdAsync(objective.Id, It.IsAny<CancellationToken>()))
            .ReturnsAsync(objective);

        var result = await _useCase.GetByIdAsync(objective.Id, CancellationToken.None);

        result.IsSuccess.Should().BeTrue();
        result.Value!.Id.Should().Be(objective.Id);
        result.Value!.KeyResults.Should().HaveCount(2);
    }

    [Fact]
    public async Task GetByIdAsync_WhenObjectiveDoesNotExist_ShouldReturnNotFound()
    {
        _mockRepository
            .Setup(r => r.GetByIdAsync(It.IsAny<Guid>(), It.IsAny<CancellationToken>()))
            .ReturnsAsync((OkrObjective?)null);

        var result = await _useCase.GetByIdAsync(Guid.NewGuid(), CancellationToken.None);

        result.IsFailure.Should().BeTrue();
        result.Errors.Should().Contain(OkrErrors.OKR_OBJECTIVE_NOT_FOUND);
    }
}
