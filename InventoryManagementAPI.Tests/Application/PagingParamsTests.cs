using InventoryManagementAPI.Application.Common.Models;

namespace InventoryManagementAPI.Tests.Application;

public class PagingParamsTests
{
    [Fact]
    public void PagingParams_ShouldClampOutOfRangeValues()
    {
        var paging = new PagingParams
        {
            PageNumber = -3,
            PageSize = 0
        };

        Assert.Equal(1, paging.PageNumber);
        Assert.Equal(1, paging.PageSize);

        paging.PageSize = 500;
        Assert.Equal(PagingParams.MaxPageSize, paging.PageSize);
    }

    [Fact]
    public void PagedResult_WithEmptyItems_ShouldComputeZeroTotalPages()
    {
        var result = new PagedResult<string>(Array.Empty<string>(), 0, 1, 10);

        Assert.Equal(0, result.TotalPages);
        Assert.Empty(result.Items);
    }
}
