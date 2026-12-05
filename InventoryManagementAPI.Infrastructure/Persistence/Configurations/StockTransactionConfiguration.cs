using InventoryManagementAPI.Domain.Entities;
using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;

namespace InventoryManagementAPI.Infrastructure.Persistence.Configurations;

public class StockTransactionConfiguration : IEntityTypeConfiguration<StockTransaction>
{
    public void Configure(EntityTypeBuilder<StockTransaction> builder)
    {
        builder.HasKey(t => t.Id);

        builder.Property(t => t.Notes)
            .HasMaxLength(500);

        builder.Property(t => t.PerformedBy)
            .IsRequired()
            .HasMaxLength(100)
            .HasDefaultValue("system");

        builder.HasIndex(t => t.CreatedAt);

        builder.HasOne(t => t.Product)
            .WithMany(p => p.Transactions)
            .HasForeignKey(t => t.ProductId)
            .OnDelete(DeleteBehavior.Cascade);

        builder.HasQueryFilter(t => !t.Product.IsDeleted);
    }
}
