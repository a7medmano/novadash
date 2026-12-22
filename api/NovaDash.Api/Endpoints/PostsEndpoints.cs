using Microsoft.EntityFrameworkCore;
using NovaDash.Api.Contracts;
using NovaDash.Api.Data;
using NovaDash.Api.Infrastructure;

namespace NovaDash.Api.Endpoints;

public static class PostsEndpoints
{
    public static void MapPostsEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/posts").WithTags("Posts");

        group.MapGet("/", async (
            NovaDashDbContext db,
            string? search, string? tag, int? userId, int? minViews,
            string? sort, string? order, int page = 1, int pageSize = 20, CancellationToken ct = default) =>
        {
            var query = db.Posts.AsNoTracking().AsQueryable();
            var term = Querying.Pattern(search);
            if (term is not null)
            {
                query = query.Where(p =>
                    EF.Functions.ILike(p.Title, term) ||
                    EF.Functions.ILike(p.Body, term) ||
                    p.Tags.Any(t => EF.Functions.ILike(t, term)));
            }

            if (!string.IsNullOrWhiteSpace(tag)) query = query.Where(p => p.Tags.Contains(tag));
            if (userId is not null) query = query.Where(p => p.UserId == userId);
            if (minViews is not null) query = query.Where(p => p.Views >= minViews);

            var desc = string.Equals(order, "desc", StringComparison.OrdinalIgnoreCase);
            query = (sort?.ToLowerInvariant()) switch
            {
                "title" => desc ? query.OrderByDescending(p => p.Title) : query.OrderBy(p => p.Title),
                "views" => desc ? query.OrderByDescending(p => p.Views) : query.OrderBy(p => p.Views),
                "likes" => desc ? query.OrderByDescending(p => p.Likes) : query.OrderBy(p => p.Likes),
                "created" => desc ? query.OrderByDescending(p => p.CreatedAt) : query.OrderBy(p => p.CreatedAt),
                _ => desc ? query.OrderByDescending(p => p.Id) : query.OrderBy(p => p.Id),
            };

            var result = await query.ToPagedAsync(page, pageSize, ct);
            return Results.Ok(result.Map(p => p.ToDto()));
        })
        .WithSummary("List posts")
        .WithDescription("Paged, searchable and sortable list of posts. Search covers title, body and tags. Sort: id, title, views, likes, created.")
        .Produces<PagedResult<PostDto>>();

        group.MapGet("/{id:int}", async (int id, NovaDashDbContext db, CancellationToken ct) =>
        {
            var post = await db.Posts.AsNoTracking().FirstOrDefaultAsync(p => p.Id == id, ct);
            return post is null ? Results.NotFound(new { message = $"Post {id} was not found." }) : Results.Ok(post.ToDto());
        })
        .WithSummary("Get one post")
        .Produces<PostDto>()
        .Produces(StatusCodes.Status404NotFound);

        group.MapGet("/{id:int}/comments", async (int id, NovaDashDbContext db, CancellationToken ct) =>
        {
            if (!await db.Posts.AnyAsync(p => p.Id == id, ct))
            {
                return Results.NotFound(new { message = $"Post {id} was not found." });
            }
            var comments = await db.Comments.AsNoTracking().Where(c => c.PostId == id).OrderBy(c => c.Id).ToListAsync(ct);
            return Results.Ok(comments.Select(c => c.ToDto()).ToList());
        })
        .WithSummary("Comments on one post")
        .Produces<IReadOnlyList<CommentDto>>()
        .Produces(StatusCodes.Status404NotFound);
    }
}
