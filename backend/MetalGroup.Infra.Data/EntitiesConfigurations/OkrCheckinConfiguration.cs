using MetalGroup.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace MetalGroup.Infra.Data.EntitiesConfigurations;

public class OkrCheckinConfiguration : IEntityTypeConfiguration<OkrCheckin>
{
    public void Configure(EntityTypeBuilder<OkrCheckin> builder)
    {
        builder.HasKey(x => x.Id);
        builder.Property(x => x.IdOkrKeyResult).IsRequired();
        builder.Property(x => x.Value).IsRequired().HasColumnType("decimal(18,4)");
        builder.Property(x => x.Confidence).IsRequired().HasConversion<int>();
        builder.Property(x => x.Comment).IsRequired(false).HasColumnType("varchar(max)");
        builder.Property(x => x.IdEmployeeAuthor).IsRequired();
        builder.Property(x => x.CreatedAt).IsRequired();
        builder.Property(x => x.IdUserOfCreation).IsRequired().HasColumnType("varchar(450)");

        builder.HasIndex(x => new { x.IdOkrKeyResult, x.CreatedAt })
            .HasDatabaseName("IX_OkrCheckin_IdOkrKeyResult_CreatedAt");

        builder.HasIndex(x => x.IdEmployeeAuthor)
            .HasDatabaseName("IX_OkrCheckin_IdEmployeeAuthor");

        builder.HasOne(x => x.OkrKeyResult)
            .WithMany(x => x.OkrCheckins)
            .HasForeignKey(x => x.IdOkrKeyResult)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(x => x.EmployeeAuthor)
            .WithMany()
            .HasForeignKey(x => x.IdEmployeeAuthor)
            .OnDelete(DeleteBehavior.NoAction);

        builder.HasOne(x => x.UserOfCreation)
            .WithMany()
            .HasForeignKey(x => x.IdUserOfCreation)
            .OnDelete(DeleteBehavior.NoAction);
    }
}
