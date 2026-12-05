using InventoryManagementAPI.Application.Common.Interfaces;
using InventoryManagementAPI.Domain.Entities;
using InventoryManagementAPI.Infrastructure.Persistence;
using Microsoft.EntityFrameworkCore;

namespace InventoryManagementAPI.Infrastructure.Repositories;

public class CategoryRepository : ICategoryRepository
{
    private readonly ApplicationDbContext _context;

    public CategoryRepository(ApplicationDbContext context)
    {
        _context = context;
    }

    public Task<Category?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default) =>
        _context.Categories.FirstOrDefaultAsync(c => c.Id == id, cancellationToken);

    public async Task<IReadOnlyList<(Category Category, int ProductCount)>> GetAllWithProductCountsAsync(CancellationToken cancellationToken = default)
    {
        var rows = await _context.Categories
            .AsNoTracking()
            .OrderBy(c => c.Name)
            .Select(c => new
            {
                Category = c,
                ProductCount = c.Products.Count(p => !p.IsDeleted)
            })
            .ToListAsync(cancellationToken);

        return rows.Select(r => (r.Category, r.ProductCount)).ToList();
    }

    public Task<int> GetProductCountAsync(Guid categoryId, CancellationToken cancellationToken = default) =>
        _context.Products.CountAsync(p => p.CategoryId == categoryId, cancellationToken);

    public Task<bool> ExistsAsync(Guid id, CancellationToken cancellationToken = default) =>
        _context.Categories.AnyAsync(c => c.Id == id, cancellationToken);

    public Task<bool> ExistsByNameAsync(string name, Guid? excludeCategoryId = null, CancellationToken cancellationToken = default)
    {
        var normalized = name.Trim().ToLower();
        return _context.Categories.AnyAsync(
            c => c.Name.ToLower() == normalized && (!excludeCategoryId.HasValue || c.Id != excludeCategoryId.Value),
            cancellationToken);
    }

    public Task<bool> HasActiveProductsAsync(Guid categoryId, CancellationToken cancellationToken = default) =>
        _context.Products.AnyAsync(p => p.CategoryId == categoryId, cancellationToken);

    public async Task AddAsync(Category category, CancellationToken cancellationToken = default) =>
        await _context.Categories.AddAsync(category, cancellationToken);
}
