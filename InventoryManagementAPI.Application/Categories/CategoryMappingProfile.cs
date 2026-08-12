using AutoMapper;
using InventoryManagementAPI.Application.Categories.DTOs;
using InventoryManagementAPI.Domain.Entities;

namespace InventoryManagementAPI.Application.Categories;

public class CategoryMappingProfile : Profile
{
    public CategoryMappingProfile()
    {
        CreateMap<Category, CategoryDto>();
    }
}
