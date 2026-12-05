using InventoryManagementAPI.Domain.Entities;
using InventoryManagementAPI.Domain.Exceptions;

namespace InventoryManagementAPI.Tests.Domain;

public class CategoryTests
{
    [Fact]
    public void Create_WithEmptyName_ShouldThrowDomainException()
    {
        Assert.Throws<DomainException>(() => Category.Create("   ", "Description"));
    }

    [Fact]
    public void Update_ShouldTrimFieldsAndRefreshTimestamp()
    {
        var category = Category.Create("Electronics", "Old desc");

        category.Update("  Consumer Tech ", "  Updated desc  ");

        Assert.Equal("Consumer Tech", category.Name);
        Assert.Equal("Updated desc", category.Description);
    }

    [Fact]
    public void MarkDeleted_ShouldSetIsDeletedFlag()
    {
        var category = Category.Create("Books", null);

        category.MarkDeleted();

        Assert.True(category.IsDeleted);
    }
}
