using Microsoft.EntityFrameworkCore;
using NovaDash.Api.Domain;

namespace NovaDash.Api.Data;

public class NovaDashDbContext(DbContextOptions<NovaDashDbContext> options) : DbContext(options)
{
    public DbSet<User> Users => Set<User>();
    public DbSet<Post> Posts => Set<Post>();
    public DbSet<Comment> Comments => Set<Comment>();
    public DbSet<Todo> Todos => Set<Todo>();
    public DbSet<Product> Products => Set<Product>();
    public DbSet<ProductReview> ProductReviews => Set<ProductReview>();
    public DbSet<Cart> Carts => Set<Cart>();
    public DbSet<CartItem> CartItems => Set<CartItem>();

    protected override void OnModelCreating(ModelBuilder b)
    {
        b.Entity<User>(e =>
        {
            e.ToTable("users");
            e.HasKey(x => x.Id);
            e.Property(x => x.FirstName).HasMaxLength(80).IsRequired();
            e.Property(x => x.LastName).HasMaxLength(80).IsRequired();
            e.Property(x => x.Email).HasMaxLength(160).IsRequired();
            e.Property(x => x.Phone).HasMaxLength(40).IsRequired();
            e.Property(x => x.Username).HasMaxLength(80).IsRequired();
            e.Property(x => x.Gender).HasMaxLength(20).IsRequired();
            e.HasIndex(x => x.Email).IsUnique();
            e.HasIndex(x => x.Username).IsUnique();
            e.HasIndex(x => x.AddressState);
            e.HasIndex(x => x.CreatedAt);

            e.Property(x => x.AddressStreet).HasColumnName("address_street").HasMaxLength(160);
            e.Property(x => x.AddressCity).HasColumnName("address_city").HasMaxLength(80);
            e.Property(x => x.AddressState).HasColumnName("address_state").HasMaxLength(80);
            e.Property(x => x.AddressStateCode).HasColumnName("address_state_code").HasMaxLength(4);
            e.Property(x => x.AddressPostalCode).HasColumnName("address_postal_code").HasMaxLength(16);
            e.Property(x => x.AddressCountry).HasColumnName("address_country").HasMaxLength(80);
            e.Property(x => x.AddressLat).HasColumnName("address_lat");
            e.Property(x => x.AddressLng).HasColumnName("address_lng");
            e.Property(x => x.CompanyName).HasColumnName("company_name").HasMaxLength(120);
            e.Property(x => x.CompanyDepartment).HasColumnName("company_department").HasMaxLength(80);
            e.Property(x => x.CompanyTitle).HasColumnName("company_title").HasMaxLength(120);
            e.Property(x => x.HairColor).HasColumnName("hair_color").HasMaxLength(40);
            e.Property(x => x.HairType).HasColumnName("hair_type").HasMaxLength(40);
        });

        b.Entity<Post>(e =>
        {
            e.ToTable("posts");
            e.HasKey(x => x.Id);
            e.Property(x => x.Title).HasMaxLength(240).IsRequired();
            e.Property(x => x.Body).IsRequired();
            e.HasIndex(x => x.UserId);
            e.HasIndex(x => x.CreatedAt);
            e.HasOne(x => x.User).WithMany(u => u.Posts).HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<Comment>(e =>
        {
            e.ToTable("comments");
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).HasMaxLength(120).IsRequired();
            e.Property(x => x.Email).HasMaxLength(160).IsRequired();
            e.Property(x => x.Body).IsRequired();
            e.HasIndex(x => x.PostId);
            e.HasOne(x => x.Post).WithMany(p => p.Comments).HasForeignKey(x => x.PostId).OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<Todo>(e =>
        {
            e.ToTable("todos");
            e.HasKey(x => x.Id);
            e.Property(x => x.Task).HasColumnName("task").HasMaxLength(240).IsRequired();
            e.HasIndex(x => x.UserId);
            e.HasIndex(x => x.Completed);
            e.HasIndex(x => x.CreatedAt);
            e.HasOne(x => x.User).WithMany(u => u.Todos).HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<Product>(e =>
        {
            e.ToTable("products");
            e.HasKey(x => x.Id);
            e.Property(x => x.Title).HasMaxLength(200).IsRequired();
            e.Property(x => x.Description).IsRequired();
            e.Property(x => x.Category).HasMaxLength(60).IsRequired();
            e.Property(x => x.Brand).HasMaxLength(80);
            e.Property(x => x.Sku).HasMaxLength(40).IsRequired();
            e.Property(x => x.Price).HasPrecision(10, 2);
            e.Property(x => x.DiscountPercentage).HasPrecision(5, 2);
            e.Property(x => x.Rating).HasPrecision(3, 2);
            e.HasIndex(x => x.Category);
            e.HasIndex(x => x.Price);
            e.HasIndex(x => x.Rating);
            e.HasIndex(x => x.CreatedAt);

            e.Property(x => x.DimensionsWidth).HasColumnName("dimensions_width");
            e.Property(x => x.DimensionsHeight).HasColumnName("dimensions_height");
            e.Property(x => x.DimensionsDepth).HasColumnName("dimensions_depth");

            e.HasMany(x => x.Reviews).WithOne(r => r.Product).HasForeignKey(r => r.ProductId).OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<ProductReview>(e =>
        {
            e.ToTable("product_reviews");
            e.HasKey(x => x.Id);
            e.Property(x => x.Comment).HasMaxLength(600).IsRequired();
            e.Property(x => x.ReviewerName).HasMaxLength(120).IsRequired();
            e.Property(x => x.ReviewerEmail).HasMaxLength(160).IsRequired();
            e.HasIndex(x => x.ProductId);
        });

        b.Entity<Cart>(e =>
        {
            e.ToTable("carts");
            e.HasKey(x => x.Id);
            e.Property(x => x.Total).HasPrecision(12, 2);
            e.Property(x => x.DiscountedTotal).HasPrecision(12, 2);
            e.HasIndex(x => x.UserId);
            e.HasIndex(x => x.CreatedAt);
            e.HasOne(x => x.User).WithMany(u => u.Carts).HasForeignKey(x => x.UserId).OnDelete(DeleteBehavior.Cascade);
            e.HasMany(x => x.Items).WithOne(i => i.Cart).HasForeignKey(i => i.CartId).OnDelete(DeleteBehavior.Cascade);
        });

        b.Entity<CartItem>(e =>
        {
            e.ToTable("cart_items");
            e.HasKey(x => x.Id);
            e.Property(x => x.Title).HasMaxLength(200).IsRequired();
            e.Property(x => x.Price).HasPrecision(10, 2);
            e.Property(x => x.Total).HasPrecision(12, 2);
            e.Property(x => x.DiscountedTotal).HasPrecision(12, 2);
            e.HasIndex(x => x.CartId);
        });
    }
}
