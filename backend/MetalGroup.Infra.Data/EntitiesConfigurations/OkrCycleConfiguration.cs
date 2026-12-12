using MetalGroup.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace MetalGroup.Infra.Data.EntitiesConfigurations;

public class OkrCycleConfiguration : IEntityTypeConfiguration<OkrCycle>
{
    public void Configure(EntityTypeBuilder<OkrCycle> builder)
    {
        builder.HasKey(x => x.Id);
        builder.Property(x => x.Code).ValueGeneratedOnAdd().UseIdentityColumn().Metadata.SetAfterSaveBehavior(PropertySaveBehavior.Ignore);
        builder.Property(x => x.IdPlatformCustomer).IsRequired();
        builder.Property(x => x.Name).IsRequired().HasColumnType("varchar(100)");
        builder.Property(x => x.StartDate).IsRequired();
        builder.Property(x => x.EndDate).IsRequired();
        builder.Property(x => x.Status).IsRequired().HasConversion<int>();
        builder.Property(x => x.CreatedAt).IsRequired();
        builder.Property(x => x.UpdatedAt).IsRequired();
        builder.Property(x => x.IdUserOfCreation).IsRequired().HasColumnType("varchar(450)");
        builder.Property(x => x.DeletedAt).IsRequired(false);
        builder.Property(x => x.IdUserOfDeletion).IsRequired(false).HasColumnType("varchar(450)");

        builder.HasIndex(x => new { x.IdPlatformCustomer, x.Name })
            .IsUnique()
            .HasFilter("[DeletedAt] IS NULL")
            .HasDatabaseName("UQ_OkrCycle_IdPlatformCustomer_Name");

        builder.ToTable(x => x.HasCheckConstraint("CK_OkrCycle_Period", "[EndDate] >= [StartDate]"));

        builder.HasOne(x => x.PlatformCustomer)
            .WithMany()
            .HasForeignKey(x => x.IdPlatformCustomer)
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
