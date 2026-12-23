namespace NovaDash.Api.Infrastructure;

/// <summary>Every failure leaves as an RFC 9457 problem document, so a client never parses a shape of its own.</summary>
public static class Problems
{
    public static IResult NotFound(string detail) => Results.Problem(
        detail: detail,
        statusCode: StatusCodes.Status404NotFound,
        title: "Not found",
        extensions: new Dictionary<string, object?> { ["traceId"] = System.Diagnostics.Activity.Current?.Id ?? Guid.NewGuid().ToString("N") });
}
