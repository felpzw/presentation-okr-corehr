using MetalGroup.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace MetalGroup.Infra.Data.EntitiesConfigurations;

public class OkrObjectiveConfiguration : IEntityTypeConfiguration<OkrObjective>
{
    public void Configure(EntityTypeBuilder<OkrObjective> builder)
    {
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Code).ValueGeneratedOnAdd().UseIdentityColumn().Metadata.SetAfterSaveBehavior(PropertySaveBehavior.Ignore);
        builder.Property(x => x.IdPlatformCustomer).IsRequired();
        builder.Property(x => x.IdOkrCycle).IsRequired();
        builder.Property(x => x.Title).IsRequired().HasColumnType("varchar(200)");
        builder.Property(x => x.Description).IsRequired(false).HasColumnType("varchar(max)");
        builder.Property(x => x.Type).IsRequired().HasConversion<int>();
        builder.Property(x => x.Level).IsRequired().HasConversion<int>();
        builder.Property(x => x.Status).IsRequired().HasConversion<int>();
        builder.Property(x => x.Progress).IsRequired().HasColumnType("decimal(5,2)");
        builder.Property(x => x.Weight).IsRequired();
        builder.Property(x => x.Confidence).IsRequired(false).HasConversion<int>();
        builder.Property(x => x.PeriodType).IsRequired().HasConversion<int>();
        builder.Property(x => x.StartDate).IsRequired();
        builder.Property(x => x.EndDate).IsRequired();
        builder.Property(x => x.IdEmployeeOwner).IsRequired(false);
        builder.Property(x => x.IdCompanyArea).IsRequired(false);
        builder.Property(x => x.IdCompany).IsRequired(false);
        builder.Property(x => x.IdParentOkrObjective).IsRequired(false);
        builder.Property(x => x.Inactive).IsRequired().HasDefaultValue(false);
        builder.Property(x => x.CreatedAt).IsRequired();
        builder.Property(x => x.UpdatedAt).IsRequired();
        builder.Property(x => x.IdUserOfCreation).IsRequired().HasColumnType("varchar(450)");
        builder.Property(x => x.DeletedAt).IsRequired(false);
        builder.Property(x => x.IdUserOfDeletion).IsRequired(false).HasColumnType("varchar(450)");

        builder.HasIndex(x => new { x.IdOkrCycle, x.IdPlatformCustomer, x.Code })
            .HasFilter("[DeletedAt] IS NULL")
            .HasDatabaseName("IX_OkrObjective_IdOkrCycle_IdPlatformCustomer_Code");

        builder.HasIndex(x => x.IdEmployeeOwner)
            .HasFilter("[IdEmployeeOwner] IS NOT NULL AND [DeletedAt] IS NULL")
            .HasDatabaseName("IX_OkrObjective_IdEmployeeOwner");

        builder.HasIndex(x => x.IdCompanyArea)
            .HasFilter("[IdCompanyArea] IS NOT NULL AND [DeletedAt] IS NULL")
            .HasDatabaseName("IX_OkrObjective_IdCompanyArea");

        builder.HasIndex(x => x.IdCompany)
            .HasFilter("[IdCompany] IS NOT NULL AND [DeletedAt] IS NULL")
            .HasDatabaseName("IX_OkrObjective_IdCompany");

        builder.HasIndex(x => x.IdParentOkrObjective)
            .HasFilter("[IdParentOkrObjective] IS NOT NULL")
            .HasDatabaseName("IX_OkrObjective_IdParentOkrObjective");

        builder.ToTable(x =>
        {
            x.HasCheckConstraint("CK_OkrObjective_Weight_Range", "[Weight] >= 1 AND [Weight] <= 100");
            x.HasCheckConstraint("CK_OkrObjective_Progress_Range", "[Progress] >= 0 AND [Progress] <= 100");
            x.HasCheckConstraint("CK_OkrObjective_Period", "[EndDate] >= [StartDate]");
        });

        builder.HasOne(x => x.PlatformCustomer)
            .WithMany()
            .HasForeignKey(x => x.IdPlatformCustomer)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(x => x.OkrCycle)
            .WithMany(x => x.OkrObjectives)
            .HasForeignKey(x => x.IdOkrCycle)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(x => x.EmployeeOwner)
            .WithMany()
            .HasForeignKey(x => x.IdEmployeeOwner)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(x => x.CompanyArea)
            .WithMany()
            .HasForeignKey(x => x.IdCompanyArea)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(x => x.Company)
            .WithMany()
            .HasForeignKey(x => x.IdCompany)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(x => x.ParentOkrObjective)
            .WithMany()
            .HasForeignKey(x => x.IdParentOkrObjective)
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
