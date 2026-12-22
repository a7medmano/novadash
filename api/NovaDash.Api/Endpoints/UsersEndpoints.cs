using Microsoft.EntityFrameworkCore;
using NovaDash.Api.Contracts;
using NovaDash.Api.Data;
using NovaDash.Api.Infrastructure;

namespace NovaDash.Api.Endpoints;

public static class UsersEndpoints
{
    public static void MapUsersEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/users").WithTags("Users");

        group.MapGet("/", async (
            NovaDashDbContext db,
            string? search, string? gender, string? role, string? state, string? city,
            int? minAge, int? maxAge, string? sort, string? order,
            int page = 1, int pageSize = 20, CancellationToken ct = default) =>
        {
            var query = db.Users.AsNoTracking().AsQueryable();
            var term = Querying.Pattern(search);
            if (term is not null)
            {
                query = query.Where(u =>
                    EF.Functions.ILike(u.FirstName + " " + u.LastName, term) ||
                    EF.Functions.ILike(u.Email, term) ||
                    EF.Functions.ILike(u.Username, term) ||
                    EF.Functions.ILike(u.AddressCity, term) ||
                    EF.Functions.ILike(u.AddressState, term) ||
                    EF.Functions.ILike(u.CompanyName!, term));
            }

            if (!string.IsNullOrWhiteSpace(gender)) query = query.Where(u => u.Gender == gender);
            if (!string.IsNullOrWhiteSpace(role)) query = query.Where(u => u.Role == role);
            if (!string.IsNullOrWhiteSpace(state)) query = query.Where(u => u.AddressState == state);
            if (!string.IsNullOrWhiteSpace(city)) query = query.Where(u => u.AddressCity == city);
            if (minAge is not null) query = query.Where(u => u.Age >= minAge);
            if (maxAge is not null) query = query.Where(u => u.Age <= maxAge);

            var desc = string.Equals(order, "desc", StringComparison.OrdinalIgnoreCase);
            query = (sort?.ToLowerInvariant()) switch
            {
                "name" => desc
                    ? query.OrderByDescending(u => u.LastName).ThenByDescending(u => u.FirstName)
                    : query.OrderBy(u => u.LastName).ThenBy(u => u.FirstName),
                "age" => desc ? query.OrderByDescending(u => u.Age) : query.OrderBy(u => u.Age),
                "email" => desc ? query.OrderByDescending(u => u.Email) : query.OrderBy(u => u.Email),
                "city" => desc ? query.OrderByDescending(u => u.AddressCity) : query.OrderBy(u => u.AddressCity),
                "state" => desc ? query.OrderByDescending(u => u.AddressState) : query.OrderBy(u => u.AddressState),
                "created" => desc ? query.OrderByDescending(u => u.CreatedAt) : query.OrderBy(u => u.CreatedAt),
                _ => desc ? query.OrderByDescending(u => u.Id) : query.OrderBy(u => u.Id),
            };

            var result = await query.ToPagedAsync(page, pageSize, ct);
            return Results.Ok(result.Map(u => u.ToDto()));
        })
        .WithSummary("List users")
        .WithDescription("Paged, searchable and sortable list of people. Search covers name, email, username, city, state and company. Sort: id, name, age, email, city, state, created.")
        .Produces<PagedResult<UserDto>>();

        group.MapGet("/{id:int}", async (int id, NovaDashDbContext db, CancellationToken ct) =>
        {
            var user = await db.Users.AsNoTracking().FirstOrDefaultAsync(u => u.Id == id, ct);
            return user is null ? Results.NotFound(new { message = $"User {id} was not found." }) : Results.Ok(user.ToDto());
        })
        .WithSummary("Get one user")
        .Produces<UserDto>()
        .Produces(StatusCodes.Status404NotFound);

        group.MapGet("/{id:int}/posts", async (int id, NovaDashDbContext db, CancellationToken ct) =>
        {
            if (!await db.Users.AnyAsync(u => u.Id == id, ct))
            {
                return Results.NotFound(new { message = $"User {id} was not found." });
            }
            var posts = await db.Posts.AsNoTracking().Where(p => p.UserId == id).OrderByDescending(p => p.CreatedAt).ToListAsync(ct);
            return Results.Ok(posts.Select(p => p.ToDto()).ToList());
        })
        .WithSummary("Posts written by one user")
        .Produces<IReadOnlyList<PostDto>>()
        .Produces(StatusCodes.Status404NotFound);

        group.MapGet("/{id:int}/todos", async (int id, NovaDashDbContext db, CancellationToken ct) =>
        {
            if (!await db.Users.AnyAsync(u => u.Id == id, ct))
            {
                return Results.NotFound(new { message = $"User {id} was not found." });
            }
            var todos = await db.Todos.AsNoTracking().Where(t => t.UserId == id).OrderBy(t => t.Id).ToListAsync(ct);
            return Results.Ok(todos.Select(t => t.ToDto()).ToList());
        })
        .WithSummary("Todos owned by one user")
        .Produces<IReadOnlyList<TodoDto>>()
        .Produces(StatusCodes.Status404NotFound);
    }
}
