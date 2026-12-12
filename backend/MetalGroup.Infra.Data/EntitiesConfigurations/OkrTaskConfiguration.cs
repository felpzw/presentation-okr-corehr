using MetalGroup.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace MetalGroup.Infra.Data.EntitiesConfigurations;

public class OkrTaskConfiguration : IEntityTypeConfiguration<OkrTask>
{
    public void Configure(EntityTypeBuilder<OkrTask> builder)
    {
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Code).ValueGeneratedOnAdd().UseIdentityColumn().Metadata.SetAfterSaveBehavior(PropertySaveBehavior.Ignore);
        builder.Property(x => x.IdOkrKeyResult).IsRequired();
        builder.Property(x => x.Title).IsRequired().HasColumnType("varchar(200)");
        builder.Property(x => x.Status).IsRequired().HasConversion<int>();
        builder.Property(x => x.IdEmployeeAssignee).IsRequired(false);
        builder.Property(x => x.DueDate).IsRequired(false);
        builder.Property(x => x.CreatedAt).IsRequired();
        builder.Property(x => x.UpdatedAt).IsRequired();
        builder.Property(x => x.IdUserOfCreation).IsRequired().HasColumnType("varchar(450)");
        builder.Property(x => x.DeletedAt).IsRequired(false);
        builder.Property(x => x.IdUserOfDeletion).IsRequired(false).HasColumnType("varchar(450)");

        builder.HasIndex(x => new { x.IdOkrKeyResult, x.Status })
            .HasFilter("[DeletedAt] IS NULL")
            .HasDatabaseName("IX_OkrTask_IdOkrKeyResult_Status");

        builder.HasIndex(x => x.IdEmployeeAssignee)
            .HasFilter("[IdEmployeeAssignee] IS NOT NULL AND [DeletedAt] IS NULL")
            .HasDatabaseName("IX_OkrTask_IdEmployeeAssignee");

        builder.HasOne(x => x.OkrKeyResult)
            .WithMany(x => x.OkrTasks)
            .HasForeignKey(x => x.IdOkrKeyResult)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(x => x.EmployeeAssignee)
            .WithMany()
            .HasForeignKey(x => x.IdEmployeeAssignee)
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
