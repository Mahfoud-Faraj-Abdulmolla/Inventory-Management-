using InventoryManagementAPI.Domain.Entities;
using InventoryManagementAPI.Domain.Enums;
using InventoryManagementAPI.Domain.Exceptions;

namespace InventoryManagementAPI.Tests.Domain;

public class ProductTests
{
    [Fact]
    public void Create_ShouldNormalizeSkuAndInitializeProperties()
    {
        var categoryId = Guid.NewGuid();

        var product = Product.Create("  Laptop Pro  ", "  16-inch  ", "  lap-001 ", 1499.50m, 25, categoryId, 5);

        Assert.Equal("Laptop Pro", product.Name);
        Assert.Equal("16-inch", product.Description);
        Assert.Equal("LAP-001", product.SKU);
        Assert.Equal(1499.50m, product.Price);
        Assert.Equal(25, product.QuantityInStock);
        Assert.Equal(5, product.LowStockThreshold);
        Assert.False(product.IsDeleted);
    }

    [Fact]
    public void Create_WithNegativePrice_ShouldThrowDomainException()
    {
        Assert.Throws<DomainException>(() =>
            Product.Create("Item", "Desc", "SKU-1", -1m, 10, Guid.NewGuid()));
    }

    [Fact]
    public void AddStock_ShouldIncreaseQuantityAndReturnStockInTransaction()
    {
        var product = Product.Create("Mouse", "Wireless", "MSE-01", 25m, 10, Guid.NewGuid());
        var originalStamp = product.ConcurrencyStamp;

        var tx = product.AddStock(15, "Supplier delivery", "admin");

        Assert.Equal(25, product.QuantityInStock);
        Assert.NotEqual(originalStamp, product.ConcurrencyStamp);
        Assert.Equal(TransactionType.StockIn, tx.Type);
        Assert.Equal(15, tx.Quantity);
        Assert.Equal(25, tx.BalanceAfter);
        Assert.Equal("admin", tx.PerformedBy);
    }

    [Fact]
    public void RemoveStock_WhenExceedingAvailableQuantity_ShouldThrowDomainException()
    {
        var product = Product.Create("Keyboard", "Mechanical", "KBD-01", 99m, 5, Guid.NewGuid());

        var ex = Assert.Throws<DomainException>(() => product.RemoveStock(8, "Order #10"));

        Assert.Contains("Available stock is only 5", ex.Message);
        Assert.Equal(5, product.QuantityInStock);
    }

    [Fact]
    public void RemoveStock_WhenValid_ShouldDecreaseQuantityAndReturnStockOutTransaction()
    {
        var product = Product.Create("Keyboard", "Mechanical", "KBD-01", 99m, 12, Guid.NewGuid());

        var tx = product.RemoveStock(4, "Order #10", "admin");

        Assert.Equal(8, product.QuantityInStock);
        Assert.Equal(TransactionType.StockOut, tx.Type);
        Assert.Equal(4, tx.Quantity);
        Assert.Equal(8, tx.BalanceAfter);
    }
}
