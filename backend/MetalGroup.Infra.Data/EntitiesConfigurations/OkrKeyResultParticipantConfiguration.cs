using MetalGroup.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace MetalGroup.Infra.Data.EntitiesConfigurations;

public class OkrKeyResultParticipantConfiguration : IEntityTypeConfiguration<OkrKeyResultParticipant>
{
    public void Configure(EntityTypeBuilder<OkrKeyResultParticipant> builder)
    {
        builder.HasKey(x => x.Id);
        builder.Property(x => x.IdOkrKeyResult).IsRequired();
        builder.Property(x => x.IdEmployee).IsRequired();
        builder.Property(x => x.CreatedAt).IsRequired();
        builder.Property(x => x.IdUserOfCreation).IsRequired().HasColumnType("varchar(450)");
        builder.Property(x => x.DeletedAt).IsRequired(false);
        builder.Property(x => x.IdUserOfDeletion).IsRequired(false).HasColumnType("varchar(450)");

        builder.HasIndex(x => new { x.IdOkrKeyResult, x.IdEmployee })
            .IsUnique()
            .HasFilter("[DeletedAt] IS NULL")
            .HasDatabaseName("UQ_OkrKeyResultParticipant_IdOkrKeyResult_IdEmployee");

        builder.HasIndex(x => x.IdEmployee)
            .HasDatabaseName("IX_OkrKeyResultParticipant_IdEmployee");

        builder.HasOne(x => x.OkrKeyResult)
            .WithMany(x => x.OkrKeyResultParticipants)
            .HasForeignKey(x => x.IdOkrKeyResult)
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
