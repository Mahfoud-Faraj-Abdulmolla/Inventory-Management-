using AutoMapper;
using InventoryManagementAPI.Application.Inventory.DTOs;
using InventoryManagementAPI.Domain.Entities;

namespace InventoryManagementAPI.Application.Inventory;

public class InventoryMappingProfile : Profile
{
    public InventoryMappingProfile()
    {
        CreateMap<StockTransaction, StockTransactionDto>();
    }
}
