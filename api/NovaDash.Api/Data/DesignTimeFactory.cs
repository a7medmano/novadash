using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Design;

namespace NovaDash.Api.Data;

/// <summary>
/// Lets <c>dotnet ef</c> build the model without starting the web host or connecting to a database.
/// </summary>
public sealed class DesignTimeFactory : IDesignTimeDbContextFactory<NovaDashDbContext>
{
    public NovaDashDbContext CreateDbContext(string[] args)
    {
        var raw = Environment.GetEnvironmentVariable("DATABASE_URL")
                  ?? "Host=localhost;Database=novadash;Username=novadash;Password=novadash";
        var connectionString = Infrastructure.Database.Normalize(raw, Infrastructure.Database.Schema);
        var options = new DbContextOptionsBuilder<NovaDashDbContext>()
            .UseNpgsql(connectionString, npgsql => npgsql.MigrationsHistoryTable("__ef_migrations_history", Infrastructure.Database.Schema))
            .Options;
        return new NovaDashDbContext(options);
    }
}
