namespace NovaDash.Api.Domain;

public class Cart
{
    public int Id { get; set; }
    public decimal Total { get; set; }
    public decimal DiscountedTotal { get; set; }
    public int TotalProducts { get; set; }
    public int TotalQuantity { get; set; }
    public DateTimeOffset CreatedAt { get; set; }

    public int UserId { get; set; }
    public User? User { get; set; }

    public List<CartItem> Items { get; set; } = [];
}

public class CartItem
{
    public int Id { get; set; }
    public int CartId { get; set; }
    public Cart? Cart { get; set; }
    public int ProductId { get; set; }
    public string Title { get; set; } = string.Empty;
    public decimal Price { get; set; }
    public int Quantity { get; set; }
    public decimal Total { get; set; }
    public decimal DiscountedTotal { get; set; }
    public string Thumbnail { get; set; } = string.Empty;
}
