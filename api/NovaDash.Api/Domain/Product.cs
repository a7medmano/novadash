namespace NovaDash.Api.Domain;

public class Product
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Description { get; set; } = string.Empty;
    public string Category { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public decimal DiscountPercentage { get; set; }
    public decimal Rating { get; set; }
    public int Stock { get; set; }
    public List<string> Tags { get; set; } = [];
    public string Brand { get; set; } = string.Empty;
    public string Sku { get; set; } = string.Empty;
    public double Weight { get; set; }
    public string WarrantyInformation { get; set; } = string.Empty;
    public string ShippingInformation { get; set; } = string.Empty;
    public string AvailabilityStatus { get; set; } = string.Empty;
    public string ReturnPolicy { get; set; } = string.Empty;
    public int MinimumOrderQuantity { get; set; }
    public string Thumbnail { get; set; } = string.Empty;
    public List<string> Images { get; set; } = [];
    public double DimensionsWidth { get; set; }
    public double DimensionsHeight { get; set; }
    public double DimensionsDepth { get; set; }
    public DateTimeOffset CreatedAt { get; set; }

    public List<ProductReview> Reviews { get; set; } = [];
}

public class ProductReview
{
    public int Id { get; set; }
    public int ProductId { get; set; }
    public Product? Product { get; set; }
    public int Rating { get; set; }
    public string Comment { get; set; } = string.Empty;
    public DateOnly Date { get; set; }
    public string ReviewerName { get; set; } = string.Empty;
    public string ReviewerEmail { get; set; } = string.Empty;
}
