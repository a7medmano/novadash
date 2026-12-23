using Microsoft.EntityFrameworkCore;
using NovaDash.Api.Contracts;
using NovaDash.Api.Data;
using NovaDash.Api.Infrastructure;

namespace NovaDash.Api.Endpoints;

public static class CartsEndpoints
{
    public static void MapCartsEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/carts").WithTags("Carts");

        group.MapGet("/", async (
            NovaDashDbContext db,
            string? search, int? userId, decimal? minTotal, decimal? maxTotal,
            string? sort, string? order, int page = 1, int pageSize = 20, CancellationToken ct = default) =>
        {
            var query = db.Carts.AsNoTracking().AsSplitQuery().AsQueryable();
            var term = Querying.Pattern(search);
            if (term is not null)
            {
                query = query.Where(c =>
                    c.User!.FirstName.Contains(search!) ||
                    c.User.LastName.Contains(search!) ||
                    c.Items.Any(i => EF.Functions.ILike(i.Title, term)));
            }

            if (userId is not null) query = query.Where(c => c.UserId == userId);
            if (minTotal is not null) query = query.Where(c => c.DiscountedTotal >= minTotal);
            if (maxTotal is not null) query = query.Where(c => c.DiscountedTotal <= maxTotal);

            var desc = string.Equals(order, "desc", StringComparison.OrdinalIgnoreCase);
            query = (sort?.ToLowerInvariant()) switch
            {
                "total" => desc ? query.OrderByDescending(c => c.Total) : query.OrderBy(c => c.Total),
                "discounted" => desc ? query.OrderByDescending(c => c.DiscountedTotal) : query.OrderBy(c => c.DiscountedTotal),
                "items" => desc ? query.OrderByDescending(c => c.TotalProducts) : query.OrderBy(c => c.TotalProducts),
                "user" => desc ? query.OrderByDescending(c => c.UserId) : query.OrderBy(c => c.UserId),
                "created" => desc ? query.OrderByDescending(c => c.CreatedAt) : query.OrderBy(c => c.CreatedAt),
                _ => desc ? query.OrderByDescending(c => c.Id) : query.OrderBy(c => c.Id),
            };

            var (pageNumber, size) = Querying.Normalize(page, pageSize);
            var total = await query.CountAsync(ct);
            var items = await query.Include(c => c.Items).Skip((int)Querying.Offset(pageNumber, size)).Take(size).ToListAsync(ct);
            return Results.Ok(new PagedResult<CartDto>(
                items.Select(c => c.ToDto()).ToList(), pageNumber, size, total, (int)Math.Ceiling(total / (double)size)));
        })
        .WithSummary("List carts")
        .WithDescription("Paged, searchable and sortable list of shopping carts, each with its line items. Sort: id, total, discounted, items, user, created.")
        .Produces<PagedResult<CartDto>>();

        group.MapGet("/{id:int}", async (int id, NovaDashDbContext db, CancellationToken ct) =>
        {
            var cart = await db.Carts.AsNoTracking().Include(c => c.Items).FirstOrDefaultAsync(c => c.Id == id, ct);
            return cart is null ? Results.NotFound(new { message = $"Cart {id} was not found." }) : Results.Ok(cart.ToDto());
        })
        .WithSummary("Get one cart")
        .Produces<CartDto>()
        .Produces(StatusCodes.Status404NotFound);
    }
}
