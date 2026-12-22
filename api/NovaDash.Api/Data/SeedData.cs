using Microsoft.EntityFrameworkCore;
using NovaDash.Api.Domain;

namespace NovaDash.Api.Data;

/// <summary>
/// Writes a fixed, realistic data set once: 36 people, 120 posts, 160 todos, 72 products
/// with reviews, and 45 carts built from real line items. The generator is seeded, so every
/// fresh database gets the same figures.
/// </summary>
public static class SeedData
{
    private static readonly Random Rng = new(20261222);
    private static readonly DateTimeOffset Now = DateTimeOffset.UtcNow;

    private static readonly string[] FirstNames =
    [
        "Amelia", "Noah", "Sofia", "Liam", "Maya", "Ethan", "Layla", "Omar", "Hana", "Yusuf",
        "Clara", "Diego", "Nadia", "Mateo", "Priya", "Jonas", "Leila", "Marcus", "Ines", "Tariq",
        "Elena", "Kofi", "Aisha", "Felix", "Rania", "Victor", "Nora", "Sami", "Iris", "Hugo",
        "Zara", "Adam", "Lina", "Theo", "Farah", "Julian"
    ];

    private static readonly string[] LastNames =
    [
        "Hassan", "Bennett", "Okafor", "Delgado", "Novak", "Farouk", "Lindqvist", "Moreau", "Kaur", "Silva",
        "Haddad", "Whitfield", "Nakamura", "Mensah", "Rossi", "Ibrahim", "Klein", "Duarte", "Salem", "Petrov",
        "Alvarez", "Bakker", "Chen", "Fischer", "Grant", "Ionescu", "Jensen", "Khalil", "Lombardi", "Mendes"
    ];

    private static readonly (string City, string State, string Code, double Lat, double Lng)[] Places =
    [
        ("Austin", "Texas", "TX", 30.2672, -97.7431),
        ("Denver", "Colorado", "CO", 39.7392, -104.9903),
        ("Portland", "Oregon", "OR", 45.5152, -122.6784),
        ("Seattle", "Washington", "WA", 47.6062, -122.3321),
        ("Chicago", "Illinois", "IL", 41.8781, -87.6298),
        ("Boston", "Massachusetts", "MA", 42.3601, -71.0589),
        ("Brooklyn", "New York", "NY", 40.6782, -73.9442),
        ("Atlanta", "Georgia", "GA", 33.7490, -84.3880),
        ("Miami", "Florida", "FL", 25.7617, -80.1918),
        ("Phoenix", "Arizona", "AZ", 33.4484, -112.0740),
        ("San Diego", "California", "CA", 32.7157, -117.1611),
        ("Minneapolis", "Minnesota", "MN", 44.9778, -93.2650),
        ("Nashville", "Tennessee", "TN", 36.1627, -86.7816),
        ("Charlotte", "North Carolina", "NC", 35.2271, -80.8431),
        ("Columbus", "Ohio", "OH", 39.9612, -82.9988),
        ("Salt Lake City", "Utah", "UT", 40.7608, -111.8910),
        ("Portland", "Maine", "ME", 43.6591, -70.2568),
        ("Boise", "Idaho", "ID", 43.6150, -116.2023),
        ("Las Vegas", "Nevada", "NV", 36.1699, -115.1398),
        ("New Orleans", "Louisiana", "LA", 29.9511, -90.0715),
        ("Detroit", "Michigan", "MI", 42.3314, -83.0458),
        ("Pittsburgh", "Pennsylvania", "PA", 40.4406, -79.9959)
    ];

    private static readonly string[] Streets =
    [
        "Maple Ave", "Oak Street", "Cedar Lane", "Birch Road", "Willow Court",
        "Juniper Way", "Aspen Drive", "Magnolia Blvd", "Chestnut Street", "Laurel Hill Road"
    ];

    private static readonly string[] Companies =
    [
        "Northwind Labs", "Contoso Analytics", "Fabrikam Studio", "Initech Cloud", "Umbrella Retail",
        "Globex Media", "Soylent Foods", "Acme Data", "Hooli", "Vandelay Imports", "Wayne Logistics", "Stark Metrics"
    ];

    private static readonly string[] Departments = ["Engineering", "Data", "Design", "Marketing", "Operations", "Finance", "Support"];

    private static readonly string[] Titles =
    [
        "Frontend Engineer", "Backend Engineer", "Data Analyst", "Product Designer", "Growth Marketer",
        "Operations Lead", "Finance Analyst", "Support Specialist", "QA Engineer", "Engineering Manager"
    ];

    private static readonly string[] Universities =
    [
        "Cairo University", "Ain Shams University", "University of Texas at Austin", "Colorado State University",
        "Oregon State University", "University of Washington", "DePaul University", "Northeastern University",
        "Georgia Tech", "Arizona State University", "Cairo Institute of Technology", "American University in Cairo"
    ];

    private static readonly string[] HairColors = ["Black", "Brown", "Blonde", "Auburn", "Red", "Grey"];
    private static readonly string[] HairTypes = ["Straight", "Wavy", "Curly", "Coily"];
    private static readonly string[] EyeColors = ["Brown", "Hazel", "Blue", "Green", "Amber"];
    private static readonly string[] BloodGroups = ["A+", "A-", "B+", "B-", "O+", "O-", "AB+", "AB-"];

    private static readonly string[] Topics =
    [
        "server-side paging", "EF Core migrations", "Angular signals", "Npgsql connection pooling",
        "index-only scans", "JWT refresh tokens", "Vercel preview builds", "Render blueprints",
        "ECharts rendering", "NgRx effects", "Postgres full-text search", "OpenAPI clients",
        "Docker layer caching", "health checks", "structured logging", "cache invalidation",
        "timezone handling", "SQL query plans", "Material theming", "Playwright accessibility checks",
        "schema isolation", "connection retries", "lazy-loaded routes", "data seeding"
    ];

    private static readonly string[] PostTemplates =
    [
        "Why {0} made our dashboard faster",
        "A practical guide to {0}",
        "What we learned shipping {0}",
        "Debugging {0} in production",
        "{0}: the parts that bite",
        "Measuring {0} before and after",
        "Five rules we follow for {0}",
        "How {0} changed our deploy process"
    ];

    private static readonly string[] Tags =
    [
        "angular", "dotnet", "efcore", "postgres", "sql", "api", "performance", "testing",
        "deploy", "observability", "design", "accessibility", "caching", "security", "ux"
    ];

    private static readonly string[] TodoTemplates =
    [
        "Review the {0} pull request",
        "Write tests for {0}",
        "Move {0} to the new schema",
        "Document {0}",
        "Fix the flaky {0} test",
        "Profile the {0} query",
        "Ship {0} to staging",
        "Bump the {0} dependency",
        "Add a dashboard card for {0}",
        "Pair with design on {0}"
    ];

    private static readonly (string Category, decimal Price, (string Brand, string Name)[] Items)[] Catalog =
    [
        ("beauty", 9.5m, [("Essence", "Lash Princess Mascara"), ("Glossier", "Liquid Blush"), ("Nivea", "Hydrating Face Mist")]),
        ("fragrances", 96m, [("Maison Margiela", "Replica Jazz Club"), ("Chanel", "Bleu Eau de Parfum"), ("Dior", "J'adore Eau de Parfum")]),
        ("furniture", 640m, [("Article", "Walnut Sideboard"), ("West Elm", "Boucle Accent Chair"), ("IKEA", "Oak Coffee Table")]),
        ("groceries", 7.5m, [("Bob's Red Mill", "Steel Cut Oats"), ("Barilla", "Bronze Cut Spaghetti"), ("Nescafe", "Instant Espresso")]),
        ("home-decoration", 46m, [("Ferm Living", "Ceramic Vase"), ("HAY", "Linen Cushion Cover"), ("Menu", "Brass Wall Mirror")]),
        ("kitchen-accessories", 88m, [("Le Creuset", "Dutch Oven 5.5L"), ("OXO", "Silicone Spatula Set"), ("Zwilling", "Chef's Knife 20cm")]),
        ("laptops", 1290m, [("Apple", "MacBook Air 13 M4"), ("Dell", "XPS 14 Ultra"), ("Lenovo", "ThinkPad X1 Carbon")]),
        ("mens-shirts", 39m, [("Uniqlo", "Oxford Shirt"), ("Everlane", "Linen Camp Collar Shirt"), ("Ralph Lauren", "Flannel Overshirt")]),
        ("mens-shoes", 110m, [("Clarks", "Desert Boot"), ("New Balance", "574 Core"), ("Adidas", "Samba OG")]),
        ("mens-watches", 260m, [("Seiko", "5 Sports Automatic"), ("Casio", "G-Shock GA-2100"), ("Tissot", "PRX Powermatic 80")]),
        ("mobile-accessories", 34m, [("Anker", "65W GaN Charger"), ("Spigen", "MagSafe Case"), ("Peak Design", "Everyday Sling")]),
        ("skin-care", 18m, [("CeraVe", "Moisturising Cream"), ("The Ordinary", "Niacinamide 10% Serum"), ("La Roche-Posay", "Anthelios SPF50")]),
        ("smartphones", 899m, [("Apple", "iPhone 17"), ("Samsung", "Galaxy S26"), ("Google", "Pixel 10")]),
        ("sports-accessories", 52m, [("Nike", "Training Duffel"), ("Decathlon", "Resistance Band Set"), ("Therabody", "Mini Massage Gun")]),
        ("sunglasses", 155m, [("Ray-Ban", "Wayfarer"), ("Persol", "649 Original"), ("Oakley", "Holbrook")]),
        ("tablets", 520m, [("Apple", "iPad Air 11"), ("Samsung", "Galaxy Tab S11"), ("Lenovo", "Tab P12")]),
        ("tops", 45m, [("COS", "Ribbed Knit Top"), ("Zara", "Poplin Blouse"), ("Mango", "Cropped Cardigan")]),
        ("vehicle", 210m, [("Bosch", "Aerotwin Wiper Set"), ("Michelin", "Pilot Sport 4 Tyre"), ("Thule", "Roof Box 400L")]),
        ("womens-bags", 240m, [("Coach", "Tabby Shoulder Bag"), ("Longchamp", "Le Pliage Tote"), ("Fossil", "Harwell Satchel")]),
        ("womens-dresses", 128m, [("Reformation", "Linen Midi Dress"), ("H&M", "Wrap Dress"), ("Whistles", "Satin Slip Dress")]),
        ("womens-jewellery", 78m, [("Mejuri", "Gold Hoop Earrings"), ("Pandora", "Charm Bracelet"), ("Monica Vinader", "Signet Ring")]),
        ("womens-shoes", 105m, [("Veja", "Campo Sneaker"), ("Birkenstock", "Arizona Sandal"), ("Dr. Martens", "1460 Boot")]),
        ("womens-watches", 165m, [("Daniel Wellington", "Petite Ashfield"), ("Fossil", "Raquel Three-Hand"), ("Swatch", "Skin Irony")]),
        ("womens-bags-travel", 195m, [("Peak Design", "Everyday Backpack"), ("Away", "Travel Duffel 40L"), ("Bellroy", "Camera Sling")])
    ];

    private static readonly string[] Reviewers =
    [
        "Mona Adel", "Chris Bell", "Ravi Menon", "Sara Lind", "Tom Baker", "Yara Fahmy",
        "Nina Kovač", "Ali Zaki", "Grace Osei", "Daniel Park", "Eva Brun", "Omar Selim"
    ];

    private static readonly string[] ReviewComments =
    [
        "Exactly what the description promised, and it arrived two days early.",
        "Good value for the price. The packaging was a bit plain.",
        "Second one I have bought. Holds up well after a year of daily use.",
        "Works fine, though the colour is slightly darker than the photos.",
        "Bought it as a gift and it was a hit.",
        "Solid build quality. Would buy again.",
        "Does the job, but I expected a slightly larger size.",
        "Shipping was quick and the item was well protected."
    ];

    private static readonly string[] CommentBodies =
    [
        "This matches what we saw on our own cluster, thanks for writing it up.",
        "Do you have numbers for the p95 after the change?",
        "We hit the same trap with pooled connections last quarter.",
        "Great write-up. The migration guard alone is worth the read.",
        "Would love a follow-up on how this behaves under load.",
        "Bookmarked. We are about to do the same migration.",
        "Small correction: the default page size is 20, not 10.",
        "The section on indexes saved me an afternoon."
    ];

    public static async Task SeedAsync(NovaDashDbContext db, ILogger logger, CancellationToken ct = default)
    {
        if (await db.Users.AnyAsync(ct))
        {
            logger.LogInformation("Seed skipped: the database already holds data.");
            return;
        }

        var users = BuildUsers();
        db.Users.AddRange(users);
        await db.SaveChangesAsync(ct);

        var posts = BuildPosts(users);
        var todos = BuildTodos(users);
        db.Posts.AddRange(posts);
        db.Todos.AddRange(todos);
        await db.SaveChangesAsync(ct);

        // Comments need the post ids the database just assigned.
        var comments = BuildComments(posts);
        db.Comments.AddRange(comments);

        var products = BuildProducts();
        db.Products.AddRange(products);
        await db.SaveChangesAsync(ct);

        var carts = BuildCarts(users, products);
        db.Carts.AddRange(carts);
        await db.SaveChangesAsync(ct);

        logger.LogInformation(
            "Seeded {Users} users, {Posts} posts, {Comments} comments, {Todos} todos, {Products} products, {Carts} carts.",
            users.Count, posts.Count, comments.Count, todos.Count, products.Count, carts.Count);
    }

    private static DateTimeOffset Spread(int maxDaysAgo) =>
        Now.AddDays(-Rng.Next(0, maxDaysAgo)).AddMinutes(-Rng.Next(0, 1440));

    private static List<User> BuildUsers()
    {
        var users = new List<User>(36);
        var usedEmails = new HashSet<string>(StringComparer.OrdinalIgnoreCase);

        for (var i = 0; i < 36; i++)
        {
            var first = FirstNames[i];
            var last = LastNames[(i * 7 + 3) % LastNames.Length];
            var place = Places[(i * 5 + 1) % Places.Length];
            var age = 21 + (i * 3) % 42;
            var username = $"{first}{last}".ToLowerInvariant();
            var email = $"{first}.{last}@novadash.dev".ToLowerInvariant();
            var suffix = 1;
            while (!usedEmails.Add(email))
            {
                email = $"{first}.{last}{++suffix}@novadash.dev".ToLowerInvariant();
            }

            var company = Companies[(i * 3) % Companies.Length];
            users.Add(new User
            {
                FirstName = first,
                LastName = last,
                MaidenName = i % 5 == 0 ? LastNames[(i * 11) % LastNames.Length] : null,
                Age = age,
                Gender = i % 2 == 0 ? "female" : "male",
                Email = email,
                Phone = $"+1 (555) 01{i:D2}-{(1000 + i * 37) % 10000:D4}",
                Username = username,
                BirthDate = DateOnly.FromDateTime(Now.UtcDateTime.AddYears(-age).AddDays(-(i * 11) % 330)),
                Image = $"https://api.dicebear.com/9.x/initials/svg?seed={Uri.EscapeDataString(first + " " + last)}&backgroundType=gradientLinear",
                BloodGroup = BloodGroups[i % BloodGroups.Length],
                Height = 158 + (i * 7) % 35,
                Weight = 54 + (i * 5) % 42,
                EyeColor = EyeColors[i % EyeColors.Length],
                University = Universities[i % Universities.Length],
                Role = i == 0 ? "admin" : i % 9 == 0 ? "moderator" : "user",
                CreatedAt = Spread(170),
                AddressStreet = $"{100 + i * 17} {Streets[i % Streets.Length]}",
                AddressCity = place.City,
                AddressState = place.State,
                AddressStateCode = place.Code,
                AddressPostalCode = $"{10000 + (i * 733) % 89999}",
                AddressCountry = "United States",
                AddressLat = Math.Round(place.Lat + (Rng.NextDouble() - 0.5) * 0.14, 4),
                AddressLng = Math.Round(place.Lng + (Rng.NextDouble() - 0.5) * 0.14, 4),
                CompanyName = company,
                CompanyDepartment = Departments[i % Departments.Length],
                CompanyTitle = Titles[i % Titles.Length],
                HairColor = HairColors[i % HairColors.Length],
                HairType = HairTypes[i % HairTypes.Length]
            });
        }

        return users;
    }

    private static List<Post> BuildPosts(List<User> users)
    {
        var posts = new List<Post>(120);
        for (var i = 0; i < 120; i++)
        {
            var topic = Topics[i % Topics.Length];
            var title = string.Format(PostTemplates[i % PostTemplates.Length], topic);
            var author = users[(i * 5 + 2) % users.Count];
            var tagA = Tags[(i * 3) % Tags.Length];
            var tagB = Tags[(i * 7 + 4) % Tags.Length];
            var tags = tagA == tagB ? new List<string> { tagA } : new List<string> { tagA, tagB };

            posts.Add(new Post
            {
                Title = char.ToUpperInvariant(title[0]) + title[1..],
                Body = $"We spent two sprints on {topic} and wrote down what actually moved the numbers. " +
                       $"The short version: measure first, keep the change small, and leave a note for the next person. " +
                       $"The long version is in the pull request, with the before and after timings.",
                Tags = tags,
                Likes = 8 + (i * 13) % 240,
                Dislikes = (i * 3) % 17,
                Views = 240 + (i * 97) % 8400,
                CreatedAt = Spread(150),
                UserId = author.Id
            });
        }

        return posts;
    }

    private static List<Todo> BuildTodos(List<User> users)
    {
        var todos = new List<Todo>(160);
        for (var i = 0; i < 160; i++)
        {
            var topic = Topics[(i * 5) % Topics.Length];
            todos.Add(new Todo
            {
                Task = string.Format(TodoTemplates[i % TodoTemplates.Length], topic),
                Completed = i % 100 < 58,
                CreatedAt = Spread(120),
                UserId = users[(i * 3 + 1) % users.Count].Id
            });
        }

        return todos;
    }

    private static List<Comment> BuildComments(List<Post> posts)
    {
        var comments = new List<Comment>();
        for (var i = 0; i < posts.Count; i++)
        {
            var count = i % 4 == 0 ? 3 : i % 3 == 0 ? 2 : 1;
            for (var c = 0; c < count; c++)
            {
                var reviewer = Reviewers[(i + c) % Reviewers.Length];
                comments.Add(new Comment
                {
                    PostId = posts[i].Id,
                    Name = reviewer,
                    Email = reviewer.ToLowerInvariant().Replace(' ', '.') + "@example.com",
                    Body = CommentBodies[(i * 2 + c) % CommentBodies.Length],
                    CreatedAt = posts[i].CreatedAt.AddHours(6 + c * 9)
                });
            }
        }

        return comments;
    }

    private static List<Product> BuildProducts()
    {
        var products = new List<Product>(72);
        var index = 0;

        foreach (var (category, basePrice, items) in Catalog)
        {
            foreach (var (brand, name) in items)
            {
                index++;
                var price = Math.Round(basePrice * (0.82m + (decimal)Rng.NextDouble() * 0.45m), 2);
                var discount = Math.Round((decimal)(Rng.NextDouble() * 24), 2);
                var rating = Math.Round(3.4m + (decimal)Rng.NextDouble() * 1.55m, 2);
                var sku = $"{category[..Math.Min(3, category.Length)].ToUpperInvariant()}-{1000 + index}";
                var images = Enumerable.Range(1, 3)
                    .Select(k => $"https://picsum.photos/seed/novadash-{sku.ToLowerInvariant()}-{k}/600/600")
                    .ToList();

                var product = new Product
                {
                    Title = name,
                    Description = $"{name} from {brand}, a {category.Replace('-', ' ')} staple. " +
                                  "Made for everyday use, with a finish that holds up and a warranty that means it.",
                    Category = category,
                    Price = price,
                    DiscountPercentage = discount,
                    Rating = rating,
                    Stock = Rng.Next(0, 130),
                    Tags = [brand.ToLowerInvariant(), category.Split('-')[0], Rng.Next(0, 2) == 0 ? "new" : "bestseller"],
                    Brand = brand,
                    Sku = sku,
                    Weight = Math.Round(0.2 + Rng.NextDouble() * 7, 2),
                    WarrantyInformation = Rng.Next(0, 3) switch
                    {
                        0 => "1 month warranty",
                        1 => "6 months warranty",
                        _ => "2 year warranty"
                    },
                    ShippingInformation = Rng.Next(0, 2) == 0 ? "Ships in 1-2 business days" : "Ships in 3-5 business days",
                    AvailabilityStatus = Rng.Next(0, 5) == 0 ? "Low Stock" : "In Stock",
                    ReturnPolicy = "30 days return policy",
                    MinimumOrderQuantity = Rng.Next(1, 4),
                    Thumbnail = images[0],
                    Images = images,
                    CreatedAt = Spread(160),
                    DimensionsWidth = Math.Round(4 + Rng.NextDouble() * 40, 2),
                    DimensionsHeight = Math.Round(4 + Rng.NextDouble() * 30, 2),
                    DimensionsDepth = Math.Round(1 + Rng.NextDouble() * 20, 2)
                };

                var reviewCount = Rng.Next(1, 5);
                for (var r = 0; r < reviewCount; r++)
                {
                    var reviewer = Reviewers[(index + r) % Reviewers.Length];
                    product.Reviews.Add(new ProductReview
                    {
                        Rating = Rng.Next(3, 6),
                        Comment = ReviewComments[(index * 2 + r) % ReviewComments.Length],
                        Date = DateOnly.FromDateTime(Now.UtcDateTime.AddDays(-Rng.Next(1, 120))),
                        ReviewerName = reviewer,
                        ReviewerEmail = reviewer.ToLowerInvariant().Replace(' ', '.') + "@example.com"
                    });
                }

                products.Add(product);
            }
        }

        return products;
    }

    private static List<Cart> BuildCarts(List<User> users, List<Product> products)
    {
        var carts = new List<Cart>(45);
        for (var i = 0; i < 45; i++)
        {
            var user = users[(i * 4 + 3) % users.Count];
            var cart = new Cart
            {
                UserId = user.Id,
                CreatedAt = Spread(60)
            };

            var lineCount = Rng.Next(1, 7);
            var used = new HashSet<int>();
            for (var l = 0; l < lineCount; l++)
            {
                var product = products[Rng.Next(0, products.Count)];
                if (!used.Add(product.Id))
                {
                    continue;
                }

                var quantity = Rng.Next(1, 4);
                var lineTotal = Math.Round(product.Price * quantity, 2);
                var discounted = Math.Round(lineTotal * (1 - product.DiscountPercentage / 100m), 2);
                cart.Items.Add(new CartItem
                {
                    ProductId = product.Id,
                    Title = product.Title,
                    Price = product.Price,
                    Quantity = quantity,
                    Total = lineTotal,
                    DiscountedTotal = discounted,
                    Thumbnail = product.Thumbnail
                });
                cart.Total += lineTotal;
                cart.DiscountedTotal += discounted;
                cart.TotalQuantity += quantity;
            }

            cart.TotalProducts = cart.Items.Count;
            carts.Add(cart);
        }

        return carts;
    }
}
