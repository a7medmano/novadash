using Microsoft.EntityFrameworkCore;
using NovaDash.Api.Contracts;
using NovaDash.Api.Data;
using NovaDash.Api.Infrastructure;

namespace NovaDash.Api.Endpoints;

public static class ProductsEndpoints
{
    public static void MapProductsEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/products").WithTags("Products");

        group.MapGet("/", async (
            NovaDashDbContext db,
            string? search, string? category, string? brand,
            decimal? minPrice, decimal? maxPrice, decimal? minRating, bool? inStock,
            string? sort, string? order, int page = 1, int pageSize = 20, CancellationToken ct = default) =>
        {
            var query = db.Products.AsNoTracking().AsSplitQuery().AsQueryable();
            var term = Querying.Pattern(search);
            if (term is not null)
            {
                query = query.Where(p =>
                    EF.Functions.ILike(p.Title, term) ||
                    EF.Functions.ILike(p.Description, term) ||
                    EF.Functions.ILike(p.Brand, term) ||
                    EF.Functions.ILike(p.Sku, term) ||
                    p.Tags.Any(t => EF.Functions.ILike(t, term)));
            }

            if (!string.IsNullOrWhiteSpace(category)) query = query.Where(p => p.Category == category);
            if (!string.IsNullOrWhiteSpace(brand)) query = query.Where(p => p.Brand == brand);
            if (minPrice is not null) query = query.Where(p => p.Price >= minPrice);
            if (maxPrice is not null) query = query.Where(p => p.Price <= maxPrice);
            if (minRating is not null) query = query.Where(p => p.Rating >= minRating);
            if (inStock == true) query = query.Where(p => p.Stock > 0);

            var desc = string.Equals(order, "desc", StringComparison.OrdinalIgnoreCase);
            query = (sort?.ToLowerInvariant()) switch
            {
                "title" => desc ? query.OrderByDescending(p => p.Title) : query.OrderBy(p => p.Title),
                "price" => desc ? query.OrderByDescending(p => p.Price) : query.OrderBy(p => p.Price),
                "rating" => desc ? query.OrderByDescending(p => p.Rating) : query.OrderBy(p => p.Rating),
                "stock" => desc ? query.OrderByDescending(p => p.Stock) : query.OrderBy(p => p.Stock),
                "discount" => desc ? query.OrderByDescending(p => p.DiscountPercentage) : query.OrderBy(p => p.DiscountPercentage),
                "created" => desc ? query.OrderByDescending(p => p.CreatedAt) : query.OrderBy(p => p.CreatedAt),
                _ => desc ? query.OrderByDescending(p => p.Id) : query.OrderBy(p => p.Id),
            };

            var (pageNumber, size) = Querying.Normalize(page, pageSize);
            var total = await query.CountAsync(ct);
            var items = await query.Include(p => p.Reviews).Skip((int)Querying.Offset(pageNumber, size)).Take(size).ToListAsync(ct);
            return Results.Ok(new PagedResult<ProductDto>(
                items.Select(p => p.ToDto()).ToList(), pageNumber, size, total, (int)Math.Ceiling(total / (double)size)));
        })
        .WithSummary("List products")
        .WithDescription("Paged, searchable and sortable catalog. Search covers title, description, brand, sku and tags. Sort: id, title, price, rating, stock, discount, created.")
        .Produces<PagedResult<ProductDto>>();

        group.MapGet("/categories", async (NovaDashDbContext db, CancellationToken ct) =>
        {
            var categories = await db.Products.AsNoTracking()
                .GroupBy(p => p.Category)
                .Select(g => new NameCountDto(g.Key, g.Count()))
                .OrderByDescending(c => c.Value)
                .ThenBy(c => c.Name)
                .ToListAsync(ct);
            return Results.Ok(categories);
        })
        .WithSummary("Product count per category")
        .Produces<IReadOnlyList<NameCountDto>>();

        group.MapGet("/{id:int}", async (int id, NovaDashDbContext db, CancellationToken ct) =>
        {
            var product = await db.Products.AsNoTracking().Include(p => p.Reviews).FirstOrDefaultAsync(p => p.Id == id, ct);
            return product is null ? Results.NotFound(new { message = $"Product {id} was not found." }) : Results.Ok(product.ToDto());
        })
        .WithSummary("Get one product, with its reviews")
        .Produces<ProductDto>()
        .Produces(StatusCodes.Status404NotFound);
    }
}
