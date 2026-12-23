using Microsoft.EntityFrameworkCore;
using NovaDash.Api.Contracts;

namespace NovaDash.Api.Infrastructure;

public static class Querying
{
    public const int MaxPageSize = 100;

    /// <summary>Nothing past this many pages exists, and capping keeps the offset inside an int.</summary>
    public const int MaxPage = 100_000;

    public static (int Page, int PageSize) Normalize(int page, int pageSize) =>
        (page < 1 ? 1 : page > MaxPage ? MaxPage : page,
         pageSize is < 1 or > MaxPageSize ? (pageSize < 1 ? 20 : MaxPageSize) : pageSize);

    /// <summary>The row to start at. A long, because (page - 1) * pageSize overflows an int.</summary>
    public static long Offset(int page, int pageSize) => (long)(page - 1) * pageSize;

    public static string? Pattern(string? search) =>
        string.IsNullOrWhiteSpace(search)
            ? null
            : "%" + search.Trim().Replace("\\", "\\\\").Replace("%", "\\%").Replace("_", "\\_") + "%";

    public static async Task<PagedResult<T>> ToPagedAsync<T>(this IQueryable<T> query, int page, int pageSize, CancellationToken ct)
    {
        var (p, size) = Normalize(page, pageSize);
        var total = await query.CountAsync(ct);
        var items = await query.Skip((int)Math.Min(Offset(p, size), int.MaxValue)).Take(size).ToListAsync(ct);
        return new PagedResult<T>(items, p, size, total, (int)Math.Ceiling(total / (double)size));
    }
}
