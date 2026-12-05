using InventoryManagementAPI.Infrastructure.Authentication;
using InventoryManagementAPI.Infrastructure.Persistence;

namespace InventoryManagementAPI.Tests.Infrastructure;

public class SecurityAndConfigTests
{
    [Fact]
    public void PasswordHasher_ShouldProduceSaltedHashesAndVerifyCorrectly()
    {
        var hasher = new Pbkdf2PasswordHasher();

        var hash1 = hasher.Hash("Admin123!");
        var hash2 = hasher.Hash("Admin123!");

        Assert.NotEqual(hash1, hash2);
        Assert.True(hasher.Verify("Admin123!", hash1));
        Assert.True(hasher.Verify("Admin123!", hash2));
        Assert.False(hasher.Verify("WrongPassword!", hash1));
    }

    [Fact]
    public void ConnectionStringHelper_ShouldParsePostgresUri()
    {
        var uri = "postgresql://myuser:p%40ssword@db.example.com:5432/inventorydb";

        var normalized = ConnectionStringHelper.Normalize(uri);

        Assert.Contains("Host=db.example.com", normalized);
        Assert.Contains("Port=5432", normalized);
        Assert.Contains("Database=inventorydb", normalized);
        Assert.Contains("Username=myuser", normalized);
        Assert.Contains("Password=p@ssword", normalized);
    }

    [Fact]
    public void ConnectionStringHelper_ShouldPreserveStandardConnectionString()
    {
        const string standard = "Host=localhost;Port=3006;Database=InventoryManagementDB;Username=postgres;Password=123";

        var normalized = ConnectionStringHelper.Normalize(standard);

        Assert.Equal(standard, normalized);
    }
}
