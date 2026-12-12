using MetalGroup.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace MetalGroup.Infra.Data.EntitiesConfigurations;

public class OkrObjectiveParticipantConfiguration : IEntityTypeConfiguration<OkrObjectiveParticipant>
{
    public void Configure(EntityTypeBuilder<OkrObjectiveParticipant> builder)
    {
        builder.HasKey(x => x.Id);
        builder.Property(x => x.IdOkrObjective).IsRequired();
        builder.Property(x => x.IdEmployee).IsRequired();
        builder.Property(x => x.CreatedAt).IsRequired();
        builder.Property(x => x.IdUserOfCreation).IsRequired().HasColumnType("varchar(450)");
        builder.Property(x => x.DeletedAt).IsRequired(false);
        builder.Property(x => x.IdUserOfDeletion).IsRequired(false).HasColumnType("varchar(450)");

        builder.HasIndex(x => new { x.IdOkrObjective, x.IdEmployee })
            .IsUnique()
            .HasFilter("[DeletedAt] IS NULL")
            .HasDatabaseName("UQ_OkrObjectiveParticipant_IdOkrObjective_IdEmployee");

        builder.HasIndex(x => x.IdEmployee)
            .HasDatabaseName("IX_OkrObjectiveParticipant_IdEmployee");

        builder.HasOne(x => x.OkrObjective)
            .WithMany(x => x.OkrObjectiveParticipants)
            .HasForeignKey(x => x.IdOkrObjective)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(x => x.Employee)
            .WithMany()
            .HasForeignKey(x => x.IdEmployee)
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
