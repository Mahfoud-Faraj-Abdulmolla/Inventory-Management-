using InventoryManagementAPI.Application.Authentication.Commands;
using InventoryManagementAPI.Application.Categories.Commands;
using InventoryManagementAPI.Application.Common.Exceptions;
using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Application.Inventory.Commands;
using InventoryManagementAPI.Application.Products.Commands;
using InventoryManagementAPI.Domain.Entities;
using InventoryManagementAPI.Domain.Enums;
using InventoryManagementAPI.Domain.Exceptions;
using InventoryManagementAPI.Infrastructure.Authentication;
using Microsoft.Extensions.Options;

namespace InventoryManagementAPI.Tests.Application;

public class InventoryHandlersTests
{
    private sealed class FakeUnitOfWork : IUnitOfWork
    {
        public int SaveCount { get; private set; }
        public Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
        {
            SaveCount++;
            return Task.FromResult(1);
        }
    }

    private sealed class FakeCurrentUserService(string username = "admin", string role = "Admin") : ICurrentUserService
    {
        public string? Username { get; } = username;
        public string? Role { get; } = role;
    }

    private sealed class InMemoryCategoryRepo : ICategoryRepository
    {
        public List<Category> Items { get; } = [];
        public Func<Guid, bool>? HasProductsPredicate { get; set; }

        public Task<Category?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
            Task.FromResult(Items.FirstOrDefault(c => c.Id == id && !c.IsDeleted));

        public Task<IReadOnlyList<(Category Category, int ProductCount)>> GetAllWithProductCountsAsync(CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<(Category, int)>>(Items.Where(c => !c.IsDeleted).Select(c => (c, 0)).ToList());

        public Task<int> GetProductCountAsync(Guid categoryId, CancellationToken cancellationToken = default) =>
            Task.FromResult(0);

        public Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default) =>
            Task.FromResult(Items.Any(c => c.Id == id && !c.IsDeleted));

        public Task<bool> ExistsByNameAsync(string name, Guid? excludeCategoryId = null, CancellationToken cancellationToken = default) =>
            Task.FromResult(Items.Any(c => !c.IsDeleted &&
                c.Name.Equals(name.Trim(), StringComparison.OrdinalIgnoreCase) &&
                (!excludeCategoryId.HasValue || c.Id != excludeCategoryId.Value)));

        public Task<bool> HasActiveProductsAsync(Guid categoryId, CancellationToken cancellationToken = default) =>
            Task.FromResult(HasProductsPredicate?.Invoke(categoryId) ?? false);

        public Task AddAsync(Category category, CancellationToken cancellationToken = default)
        {
            Items.Add(category);
            return Task.CompletedTask;
        }
    }

    private sealed class InMemoryProductRepo : IProductRepository
    {
        public List<Product> Items { get; } = [];

        public Task<Product?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
            Task.FromResult(Items.FirstOrDefault(p => p.Id == id && !p.IsDeleted));

        public Task<(IReadOnlyList<Product> Items, int TotalCount)> GetPagedAsync(
            int pageNumber, int pageSize, string? searchName, string? searchSku, Guid? categoryId,
            string? stockStatus = null, string? sortBy = null, CancellationToken cancellationToken = default) =>
            Task.FromResult<(IReadOnlyList<Product>, int)>((Items, Items.Count));

        public Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default) =>
            Task.FromResult(Items.Any(p => p.Id == id && !p.IsDeleted));

        public Task<bool> ExistsSkuAsync(string sku, Guid? excludeProductId = null, CancellationToken cancellationToken = default)
        {
            var normalized = Product.NormalizeSku(sku);
            return Task.FromResult(Items.Any(p => !p.IsDeleted && p.SKU == normalized && (!excludeProductId.HasValue || p.Id != excludeProductId.Value)));
        }

        public Task AddAsync(Product product, CancellationToken cancellationToken = default)
        {
            Items.Add(product);
            return Task.CompletedTask;
        }
    }

    private sealed class InMemoryTxRepo : IStockTransactionRepository
    {
        public List<StockTransaction> Items { get; } = [];

        public Task AddAsync(StockTransaction transaction, CancellationToken cancellationToken = default)
        {
            Items.Add(transaction);
            return Task.CompletedTask;
        }

        public Task<IReadOnlyList<StockTransaction>> GetByProductIdAsync(Guid productId, CancellationToken cancellationToken = default) =>
            Task.FromResult<IReadOnlyList<StockTransaction>>(Items.Where(t => t.ProductId == productId).ToList());

        public Task<(IReadOnlyList<StockTransaction> Items, int TotalCount)> GetPagedAsync(
            int pageNumber, int pageSize, Guid? productId, TransactionType? type, CancellationToken cancellationToken = default) =>
            Task.FromResult<(IReadOnlyList<StockTransaction>, int)>((Items, Items.Count));
    }

    private sealed class InMemoryUserRepo : IUserRepository
    {
        public List<User> Items { get; } = [];

        public Task<User?> GetByUsernameAsync(string username, CancellationToken cancellationToken = default) =>
            Task.FromResult(Items.FirstOrDefault(u => u.Username == username.Trim().ToLowerInvariant()));

        public Task<bool> ExistsByUsernameAsync(string username, CancellationToken cancellationToken = default) =>
            Task.FromResult(Items.Any(u => u.Username == username.Trim().ToLowerInvariant()));

        public Task AddAsync(User user, CancellationToken cancellationToken = default)
        {
            Items.Add(user);
            return Task.CompletedTask;
        }
    }

    [Fact]
    public async Task CreateProduct_WithOpeningStock_ShouldCreateInitialStockTransaction()
    {
        var categories = new InMemoryCategoryRepo();
        var category = Category.Create("Electronics", "Tech");
        categories.Items.Add(category);

        var products = new InMemoryProductRepo();
        var txs = new InMemoryTxRepo();
        var uow = new FakeUnitOfWork();

        var handler = new CreateProductCommandHandler(products, categories, txs, new FakeCurrentUserService(), uow);
        var dto = await handler.Handle(new CreateProductCommand("Monitor", "4K", "mon-01", 399m, 15, category.Id), CancellationToken.None);

        Assert.Equal("MON-01", dto.SKU);
        Assert.Equal(15, dto.QuantityInStock);
        Assert.Single(txs.Items);
        Assert.Equal(TransactionType.StockIn, txs.Items[0].Type);
        Assert.Equal(15, txs.Items[0].BalanceAfter);
        Assert.Equal(1, uow.SaveCount);
    }

    [Fact]
    public async Task CreateProduct_WithDuplicateSku_ShouldThrowConflictException()
    {
        var categories = new InMemoryCategoryRepo();
        var category = Category.Create("Electronics", "Tech");
        categories.Items.Add(category);

        var products = new InMemoryProductRepo();
        products.Items.Add(Product.Create("Existing", "Desc", "DUP-01", 10m, 5, category.Id));

        var handler = new CreateProductCommandHandler(products, categories, new InMemoryTxRepo(), new FakeCurrentUserService(), new FakeUnitOfWork());

        await Assert.ThrowsAsync<ConflictException>(() =>
            handler.Handle(new CreateProductCommand("Another", "Desc", "dup-01", 20m, 1, category.Id), CancellationToken.None));
    }

    [Fact]
    public async Task DeleteCategory_WithActiveProducts_ShouldThrowBadRequestException()
    {
        var categories = new InMemoryCategoryRepo();
        var category = Category.Create("Books", "Print");
        categories.Items.Add(category);
        categories.HasProductsPredicate = id => id == category.Id;

        var handler = new DeleteCategoryCommandHandler(categories, new FakeUnitOfWork());

        await Assert.ThrowsAsync<BadRequestException>(() =>
            handler.Handle(new DeleteCategoryCommand(category.Id), CancellationToken.None));
    }

    [Fact]
    public async Task RemoveStock_WhenInsufficient_ShouldThrowDomainException()
    {
        var products = new InMemoryProductRepo();
        var product = Product.Create("Desk", "Wood", "DSK-01", 250m, 3, Guid.NewGuid());
        products.Items.Add(product);

        var handler = new RemoveStockCommandHandler(products, new InMemoryTxRepo(), new FakeCurrentUserService(), new FakeUnitOfWork());

        await Assert.ThrowsAsync<DomainException>(() =>
            handler.Handle(new RemoveStockCommand(product.Id, 10, "Sale"), CancellationToken.None));
    }

    [Fact]
    public async Task RegisterAndLogin_ShouldHashVerifyAndIssueJwt()
    {
        var users = new InMemoryUserRepo();
        var hasher = new Pbkdf2PasswordHasher();
        var jwt = new JwtTokenGenerator(Options.Create(new JwtSettings
        {
            Secret = "UnitTestSecretKeyThatIsLongEnoughForHmacSha256!",
            Issuer = "TestIssuer",
            Audience = "TestAudience",
            ExpiryMinutes = 60
        }));

        var registerHandler = new RegisterCommandHandler(users, hasher, jwt, new FakeUnitOfWork());
        var regResult = await registerHandler.Handle(new RegisterCommand("mahfoud", "Secret123!", "Mahfoud Faraj"), CancellationToken.None);

        Assert.Equal("mahfoud", regResult.Username);
        Assert.Equal("User", regResult.Role);
        Assert.False(string.IsNullOrWhiteSpace(regResult.Token));

        var loginHandler = new LoginCommandHandler(users, hasher, jwt);
        var loginResult = await loginHandler.Handle(new LoginCommand("mahfoud", "Secret123!"), CancellationToken.None);
        Assert.Equal("mahfoud", loginResult.Username);

        await Assert.ThrowsAsync<UnauthorizedException>(() =>
            loginHandler.Handle(new LoginCommand("mahfoud", "WrongPass"), CancellationToken.None));
    }
}
