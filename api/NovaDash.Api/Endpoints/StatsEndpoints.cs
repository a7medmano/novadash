using Microsoft.EntityFrameworkCore;
using NovaDash.Api.Contracts;
using NovaDash.Api.Data;

namespace NovaDash.Api.Endpoints;

public static class StatsEndpoints
{
    public static void MapStatsEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/stats").WithTags("Stats");

        group.MapGet("/dashboard", async (NovaDashDbContext db, CancellationToken ct) =>
        {
            var users = await db.Users.CountAsync(ct);
            var states = await db.Users.Select(u => u.AddressState).Distinct().CountAsync(ct);
            var posts = await db.Posts.CountAsync(ct);
            var comments = await db.Comments.CountAsync(ct);
            var products = await db.Products.CountAsync(ct);
            var reviews = await db.ProductReviews.CountAsync(ct);
            var averageRating = reviews == 0 ? 0 : await db.ProductReviews.AverageAsync(r => (double)r.Rating);
            var todos = await db.Todos.CountAsync(ct);
            var todosCompleted = await db.Todos.CountAsync(t => t.Completed, ct);
            var carts = await db.Carts.CountAsync(ct);
            var revenue = carts == 0 ? 0m : await db.Carts.SumAsync(c => c.DiscountedTotal, ct);
            var grossRevenue = carts == 0 ? 0m : await db.Carts.SumAsync(c => c.Total, ct);
            var unitsSold = carts == 0 ? 0 : await db.Carts.SumAsync(c => c.TotalQuantity, ct);

            var categories = (await db.Products
                    .GroupBy(p => p.Category)
                    .Select(g => new { Name = g.Key, Value = g.Count() })
                    .ToListAsync(ct))
                .OrderByDescending(c => c.Value).ThenBy(c => c.Name, StringComparer.Ordinal)
                .Select(c => new NameCountDto(c.Name, c.Value))
                .ToList();

            var regions = (await db.Users
                    .GroupBy(u => u.AddressState)
                    .Select(g => new { Name = g.Key, Value = g.Count() })
                    .ToListAsync(ct))
                .OrderByDescending(c => c.Value).ThenBy(c => c.Name, StringComparer.Ordinal)
                .Take(10)
                .Select(c => new NameCountDto(c.Name, c.Value))
                .ToList();

            var topRated = (await db.Products.AsNoTracking()
                    .OrderByDescending(p => p.Rating).ThenByDescending(p => p.Stock)
                    .Take(4)
                    .Select(p => new { p.Id, p.Title, p.Category, p.Rating, p.Price, p.Thumbnail })
                    .ToListAsync(ct))
                .Select(p => new ProductCardDto(p.Id, p.Title, p.Category, p.Rating, p.Price, p.Thumbnail))
                .ToList();

            var since = DateTimeOffset.UtcNow.AddDays(-29).Date;
            var sinceOffset = new DateTimeOffset(since, TimeSpan.Zero);
            var postDays = await db.Posts.Where(p => p.CreatedAt >= sinceOffset).Select(p => p.CreatedAt).ToListAsync(ct);
            var userDays = await db.Users.Where(u => u.CreatedAt >= sinceOffset).Select(u => u.CreatedAt).ToListAsync(ct);
            var cartRows = await db.Carts.Where(c => c.CreatedAt >= sinceOffset)
                .Select(c => new { c.CreatedAt, c.DiscountedTotal }).ToListAsync(ct);

            var timeline = new List<TimelinePointDto>(30);
            for (var day = 0; day < 30; day++)
            {
                var date = DateOnly.FromDateTime(since.AddDays(day));
                timeline.Add(new TimelinePointDto(
                    date,
                    userDays.Count(d => DateOnly.FromDateTime(d.UtcDateTime) == date),
                    postDays.Count(d => DateOnly.FromDateTime(d.UtcDateTime) == date),
                    cartRows.Count(c => DateOnly.FromDateTime(c.CreatedAt.UtcDateTime) == date),
                    cartRows.Where(c => DateOnly.FromDateTime(c.CreatedAt.UtcDateTime) == date).Sum(c => c.DiscountedTotal)));
            }

            return Results.Ok(new DashboardStatsDto(
                users, states, posts, comments, products, categories.Count, reviews,
                Math.Round(averageRating, 2), todos, todosCompleted,
                todos == 0 ? 0 : Math.Round(todosCompleted * 100.0 / todos, 1),
                carts, revenue, grossRevenue,
                carts == 0 ? 0m : Math.Round(revenue / carts, 2), unitsSold,
                categories, regions, topRated, timeline));
        })
        .WithSummary("Dashboard figures")
        .WithDescription("Every number the dashboard shows, aggregated by the API: record counts, product categories, regions, the best rated products and a 30-day timeline of new users, posts, carts and revenue.")
        .Produces<DashboardStatsDto>();

        group.MapGet("/timeline", async (NovaDashDbContext db, int days = 30, CancellationToken ct = default) =>
        {
            var window = days is < 1 or > 365 ? 30 : days;
            var since = DateTimeOffset.UtcNow.AddDays(-(window - 1)).Date;
            var sinceOffset = new DateTimeOffset(since, TimeSpan.Zero);
            var postDays = await db.Posts.Where(p => p.CreatedAt >= sinceOffset).Select(p => p.CreatedAt).ToListAsync(ct);
            var cartRows = await db.Carts.Where(c => c.CreatedAt >= sinceOffset)
                .Select(c => new { c.CreatedAt, c.DiscountedTotal }).ToListAsync(ct);

            var timeline = new List<TimelinePointDto>(window);
            for (var day = 0; day < window; day++)
            {
                var date = DateOnly.FromDateTime(since.AddDays(day));
                timeline.Add(new TimelinePointDto(
                    date,
                    0,
                    postDays.Count(d => DateOnly.FromDateTime(d.UtcDateTime) == date),
                    cartRows.Count(c => DateOnly.FromDateTime(c.CreatedAt.UtcDateTime) == date),
                    cartRows.Where(c => DateOnly.FromDateTime(c.CreatedAt.UtcDateTime) == date).Sum(c => c.DiscountedTotal)));
            }

            return Results.Ok(timeline);
        })
        .WithSummary("Posts, carts and revenue per day")
        .Produces<IReadOnlyList<TimelinePointDto>>();
    }
}
