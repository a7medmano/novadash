using Microsoft.EntityFrameworkCore;
using NovaDash.Api.Contracts;
using NovaDash.Api.Data;
using NovaDash.Api.Infrastructure;

namespace NovaDash.Api.Endpoints;

public static class TodosEndpoints
{
    public static void MapTodosEndpoints(this IEndpointRouteBuilder app)
    {
        var group = app.MapGroup("/api/todos").WithTags("Todos");

        group.MapGet("/", async (
            NovaDashDbContext db,
            string? search, bool? completed, int? userId,
            string? sort, string? order, int page = 1, int pageSize = 20, CancellationToken ct = default) =>
        {
            var query = db.Todos.AsNoTracking().AsQueryable();
            var term = Querying.Pattern(search);
            if (term is not null) query = query.Where(t => EF.Functions.ILike(t.Task, term));
            if (completed is not null) query = query.Where(t => t.Completed == completed);
            if (userId is not null) query = query.Where(t => t.UserId == userId);

            var desc = string.Equals(order, "desc", StringComparison.OrdinalIgnoreCase);
            query = (sort?.ToLowerInvariant()) switch
            {
                "task" => desc ? query.OrderByDescending(t => t.Task) : query.OrderBy(t => t.Task),
                "user" => desc ? query.OrderByDescending(t => t.UserId) : query.OrderBy(t => t.UserId),
                "created" => desc ? query.OrderByDescending(t => t.CreatedAt) : query.OrderBy(t => t.CreatedAt),
                _ => desc ? query.OrderByDescending(t => t.Id) : query.OrderBy(t => t.Id),
            };

            var result = await query.ToPagedAsync(page, pageSize, ct);
            return Results.Ok(result.Map(t => t.ToDto()));
        })
        .WithSummary("List todos")
        .WithDescription("Paged, searchable and sortable list of tasks. Sort: id, task, user, created.")
        .Produces<PagedResult<TodoDto>>();

        group.MapGet("/{id:int}", async (int id, NovaDashDbContext db, CancellationToken ct) =>
        {
            var todo = await db.Todos.AsNoTracking().FirstOrDefaultAsync(t => t.Id == id, ct);
            return todo is null ? Results.NotFound(new { message = $"Todo {id} was not found." }) : Results.Ok(todo.ToDto());
        })
        .WithSummary("Get one todo")
        .Produces<TodoDto>()
        .Produces(StatusCodes.Status404NotFound);
    }
}
