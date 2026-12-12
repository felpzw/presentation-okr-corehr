using MetalGroup.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace MetalGroup.Infra.Data.EntitiesConfigurations;

public class OkrKeyResultConfiguration : IEntityTypeConfiguration<OkrKeyResult>
{
    public void Configure(EntityTypeBuilder<OkrKeyResult> builder)
    {
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Code).ValueGeneratedOnAdd().UseIdentityColumn().Metadata.SetAfterSaveBehavior(PropertySaveBehavior.Ignore);
        builder.Property(x => x.IdOkrObjective).IsRequired();
        builder.Property(x => x.Title).IsRequired().HasColumnType("varchar(200)");
        builder.Property(x => x.MetricType).IsRequired().HasConversion<int>();
        builder.Property(x => x.StartValue).IsRequired().HasColumnType("decimal(18,4)");
        builder.Property(x => x.TargetValue).IsRequired().HasColumnType("decimal(18,4)");
        builder.Property(x => x.CurrentValue).IsRequired().HasColumnType("decimal(18,4)");
        builder.Property(x => x.Unit).IsRequired(false).HasColumnType("varchar(20)");
        builder.Property(x => x.Weight).IsRequired();
        builder.Property(x => x.Progress).IsRequired().HasColumnType("decimal(5,2)");
        builder.Property(x => x.Status).IsRequired().HasConversion<int>();
        builder.Property(x => x.Confidence).IsRequired(false).HasConversion<int>();
        builder.Property(x => x.Perspective).IsRequired(false).HasColumnType("varchar(100)");
        builder.Property(x => x.IdEmployeeOwner).IsRequired(false);
        builder.Property(x => x.CreatedAt).IsRequired();
        builder.Property(x => x.UpdatedAt).IsRequired();
        builder.Property(x => x.IdUserOfCreation).IsRequired().HasColumnType("varchar(450)");
        builder.Property(x => x.DeletedAt).IsRequired(false);
        builder.Property(x => x.IdUserOfDeletion).IsRequired(false).HasColumnType("varchar(450)");

        builder.HasIndex(x => new { x.IdOkrObjective, x.Code })
            .HasFilter("[DeletedAt] IS NULL")
            .HasDatabaseName("IX_OkrKeyResult_IdOkrObjective_Code");

        builder.HasIndex(x => x.IdEmployeeOwner)
            .HasFilter("[IdEmployeeOwner] IS NOT NULL AND [DeletedAt] IS NULL")
            .HasDatabaseName("IX_OkrKeyResult_IdEmployeeOwner");

        builder.ToTable(x =>
        {
            x.HasCheckConstraint("CK_OkrKeyResult_Weight_Range", "[Weight] >= 1 AND [Weight] <= 100");
            x.HasCheckConstraint("CK_OkrKeyResult_Progress_Range", "[Progress] >= 0 AND [Progress] <= 100");
        });

        builder.HasOne(x => x.OkrObjective)
            .WithMany(x => x.OkrKeyResults)
            .HasForeignKey(x => x.IdOkrObjective)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(x => x.EmployeeOwner)
            .WithMany()
            .HasForeignKey(x => x.IdEmployeeOwner)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(x => x.UserOfCreation)
            .WithMany()
            .HasForeignKey(x => x.IdUserOfCreation)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(x => x.UserOfDeletion)
            .WithMany()
            .HasForeignKey(x => x.IdUserOfDeletion)
            .OnDelete(DeleteBehavior.NoAction);
    }
}
