namespace NovaDash.Api.Domain;

public class User
{
    public int Id { get; set; }
    public string FirstName { get; set; } = string.Empty;
    public string LastName { get; set; } = string.Empty;
    public string? MaidenName { get; set; }
    public int Age { get; set; }
    public string Gender { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Phone { get; set; } = string.Empty;
    public string Username { get; set; } = string.Empty;
    public DateOnly BirthDate { get; set; }
    public string Image { get; set; } = string.Empty;
    public string? BloodGroup { get; set; }
    public double? Height { get; set; }
    public double? Weight { get; set; }
    public string? EyeColor { get; set; }
    public string? University { get; set; }
    public string? Role { get; set; }
    public DateTimeOffset CreatedAt { get; set; }

    public string AddressStreet { get; set; } = string.Empty;
    public string AddressCity { get; set; } = string.Empty;
    public string AddressState { get; set; } = string.Empty;
    public string AddressStateCode { get; set; } = string.Empty;
    public string AddressPostalCode { get; set; } = string.Empty;
    public string AddressCountry { get; set; } = "United States";
    public double? AddressLat { get; set; }
    public double? AddressLng { get; set; }

    public string? CompanyName { get; set; }
    public string? CompanyDepartment { get; set; }
    public string? CompanyTitle { get; set; }

    public string? HairColor { get; set; }
    public string? HairType { get; set; }

    public List<Post> Posts { get; set; } = [];
    public List<Todo> Todos { get; set; } = [];
    public List<Cart> Carts { get; set; } = [];
}
