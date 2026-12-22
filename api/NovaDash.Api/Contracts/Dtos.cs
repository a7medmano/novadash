using NovaDash.Api.Domain;

namespace NovaDash.Api.Contracts;

public sealed record CoordinatesDto(double Lat, double Lng);

public sealed record AddressDto(
    string Address,
    string City,
    string State,
    string StateCode,
    string PostalCode,
    string Country,
    CoordinatesDto? Coordinates);

public sealed record CompanyDto(string Name, string Department, string Title);

public sealed record HairDto(string Color, string Type);

public sealed record UserDto(
    int Id,
    string FirstName,
    string LastName,
    string? MaidenName,
    int Age,
    string Gender,
    string Email,
    string Phone,
    string Username,
    DateOnly BirthDate,
    string Image,
    string? BloodGroup,
    double? Height,
    double? Weight,
    string? EyeColor,
    AddressDto Address,
    string? University,
    string? Role,
    CompanyDto? Company,
    HairDto? Hair,
    DateTimeOffset CreatedAt);

public sealed record ReactionsDto(int Likes, int Dislikes);

public sealed record PostDto(
    int Id,
    string Title,
    string Body,
    IReadOnlyList<string> Tags,
    ReactionsDto Reactions,
    int Views,
    int UserId,
    DateTimeOffset CreatedAt);

public sealed record CommentDto(int Id, int PostId, string Name, string Email, string Body, DateTimeOffset CreatedAt);

public sealed record TodoDto(int Id, string Todo, bool Completed, int UserId, DateTimeOffset CreatedAt);

public sealed record DimensionsDto(double Width, double Height, double Depth);

public sealed record ReviewDto(int Rating, string Comment, DateOnly Date, string ReviewerName, string ReviewerEmail);

public sealed record ProductDto(
    int Id,
    string Title,
    string Description,
    string Category,
    decimal Price,
    decimal DiscountPercentage,
    decimal Rating,
    int Stock,
    IReadOnlyList<string> Tags,
    string? Brand,
    string Sku,
    double Weight,
    string WarrantyInformation,
    string ShippingInformation,
    string AvailabilityStatus,
    IReadOnlyList<ReviewDto> Reviews,
    string ReturnPolicy,
    int MinimumOrderQuantity,
    string Thumbnail,
    IReadOnlyList<string> Images,
    DimensionsDto Dimensions,
    DateTimeOffset CreatedAt);

public sealed record CartItemDto(
    int Id,
    string Title,
    decimal Price,
    int Quantity,
    decimal Total,
    decimal DiscountedTotal,
    string Thumbnail);

public sealed record CartDto(
    int Id,
    decimal Total,
    decimal DiscountedTotal,
    int UserId,
    int TotalProducts,
    int TotalQuantity,
    IReadOnlyList<CartItemDto> Products,
    DateTimeOffset CreatedAt);

public sealed record PagedResult<T>(
    IReadOnlyList<T> Items,
    int Page,
    int PageSize,
    int Total,
    int TotalPages);

public sealed record NameCountDto(string Name, int Value);

public sealed record ProductCardDto(int Id, string Title, string Category, decimal Rating, decimal Price, string Thumbnail);

public sealed record TimelinePointDto(DateOnly Date, int Users, int Posts, int Carts, decimal Revenue);

public sealed record DashboardStatsDto(
    int Users,
    int States,
    int Posts,
    int Comments,
    int Products,
    int Categories,
    int Reviews,
    double AverageRating,
    int Todos,
    int TodosCompleted,
    double TodoCompletionPercent,
    int Carts,
    decimal Revenue,
    decimal GrossRevenue,
    decimal AverageCartValue,
    int UnitsSold,
    IReadOnlyList<NameCountDto> TopCategories,
    IReadOnlyList<NameCountDto> UsersByState,
    IReadOnlyList<ProductCardDto> TopRatedProducts,
    IReadOnlyList<TimelinePointDto> Timeline);

public static class Mapping
{
    public static UserDto ToDto(this User u) => new(
        u.Id, u.FirstName, u.LastName, u.MaidenName, u.Age, u.Gender, u.Email, u.Phone, u.Username,
        u.BirthDate, u.Image, u.BloodGroup, u.Height, u.Weight, u.EyeColor,
        new AddressDto(u.AddressStreet, u.AddressCity, u.AddressState, u.AddressStateCode,
            u.AddressPostalCode, u.AddressCountry,
            u.AddressLat is null || u.AddressLng is null ? null : new CoordinatesDto(u.AddressLat.Value, u.AddressLng.Value)),
        u.University, u.Role,
        u.CompanyName is null ? null : new CompanyDto(u.CompanyName, u.CompanyDepartment ?? string.Empty, u.CompanyTitle ?? string.Empty),
        u.HairColor is null ? null : new HairDto(u.HairColor, u.HairType ?? string.Empty),
        u.CreatedAt);

    public static PostDto ToDto(this Post p) => new(
        p.Id, p.Title, p.Body, p.Tags, new ReactionsDto(p.Likes, p.Dislikes), p.Views, p.UserId, p.CreatedAt);

    public static CommentDto ToDto(this Comment c) => new(c.Id, c.PostId, c.Name, c.Email, c.Body, c.CreatedAt);

    public static TodoDto ToDto(this Todo t) => new(t.Id, t.Task, t.Completed, t.UserId, t.CreatedAt);

    public static ProductDto ToDto(this Product p) => new(
        p.Id, p.Title, p.Description, p.Category, p.Price, p.DiscountPercentage, p.Rating, p.Stock, p.Tags,
        p.Brand, p.Sku, p.Weight, p.WarrantyInformation, p.ShippingInformation, p.AvailabilityStatus,
        p.Reviews.OrderByDescending(r => r.Date).Select(r => new ReviewDto(r.Rating, r.Comment, r.Date, r.ReviewerName, r.ReviewerEmail)).ToList(),
        p.ReturnPolicy, p.MinimumOrderQuantity, p.Thumbnail, p.Images,
        new DimensionsDto(p.DimensionsWidth, p.DimensionsHeight, p.DimensionsDepth), p.CreatedAt);

    public static CartDto ToDto(this Cart c) => new(
        c.Id, c.Total, c.DiscountedTotal, c.UserId, c.TotalProducts, c.TotalQuantity,
        c.Items.OrderBy(i => i.Id).Select(i => new CartItemDto(i.ProductId, i.Title, i.Price, i.Quantity, i.Total, i.DiscountedTotal, i.Thumbnail)).ToList(),
        c.CreatedAt);
}

public static class PagedResultExtensions
{
    public static PagedResult<TOut> Map<TIn, TOut>(this PagedResult<TIn> source, Func<TIn, TOut> map) =>
        new(source.Items.Select(map).ToList(), source.Page, source.PageSize, source.Total, source.TotalPages);
}
