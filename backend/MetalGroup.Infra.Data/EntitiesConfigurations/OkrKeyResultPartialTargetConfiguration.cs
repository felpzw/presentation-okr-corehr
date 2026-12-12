using MetalGroup.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace MetalGroup.Infra.Data.EntitiesConfigurations;

public class OkrKeyResultPartialTargetConfiguration : IEntityTypeConfiguration<OkrKeyResultPartialTarget>
{
    public void Configure(EntityTypeBuilder<OkrKeyResultPartialTarget> builder)
    {
        builder.HasKey(x => x.Id);
        builder.Property(x => x.IdOkrKeyResult).IsRequired();
        builder.Property(x => x.MonthNumber).IsRequired();
        builder.Property(x => x.Value).IsRequired().HasColumnType("decimal(18,4)");

        builder.HasIndex(x => new { x.IdOkrKeyResult, x.MonthNumber })
            .IsUnique()
            .HasDatabaseName("UQ_OkrKeyResultPartialTarget_IdOkrKeyResult_MonthNumber");

        builder.ToTable(x => x.HasCheckConstraint("CK_OkrKeyResultPartialTarget_MonthNumber", "[MonthNumber] >= 1 AND [MonthNumber] <= 12"));

        builder.HasOne(x => x.OkrKeyResult)
            .WithMany(x => x.OkrKeyResultPartialTargets)
            .HasForeignKey(x => x.IdOkrKeyResult)
            .OnDelete(DeleteBehavior.NoAction);
    }
}
