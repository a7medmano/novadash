using System;
using System.Collections.Generic;
using Microsoft.EntityFrameworkCore.Migrations;
using Npgsql.EntityFrameworkCore.PostgreSQL.Metadata;

#nullable disable

namespace NovaDash.Api.Migrations;

/// <inheritdoc />
public partial class _20261222200525_InitialCreate : Migration
{
    /// <inheritdoc />
    protected override void Up(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.CreateTable(
            name: "products",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Title = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                Description = table.Column<string>(type: "text", nullable: false),
                Category = table.Column<string>(type: "character varying(60)", maxLength: 60, nullable: false),
                Price = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: false),
                DiscountPercentage = table.Column<decimal>(type: "numeric(5,2)", precision: 5, scale: 2, nullable: false),
                Rating = table.Column<decimal>(type: "numeric(3,2)", precision: 3, scale: 2, nullable: false),
                Stock = table.Column<int>(type: "integer", nullable: false),
                Tags = table.Column<List<string>>(type: "text[]", nullable: false),
                Brand = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                Sku = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                Weight = table.Column<double>(type: "double precision", nullable: false),
                WarrantyInformation = table.Column<string>(type: "text", nullable: false),
                ShippingInformation = table.Column<string>(type: "text", nullable: false),
                AvailabilityStatus = table.Column<string>(type: "text", nullable: false),
                ReturnPolicy = table.Column<string>(type: "text", nullable: false),
                MinimumOrderQuantity = table.Column<int>(type: "integer", nullable: false),
                Thumbnail = table.Column<string>(type: "text", nullable: false),
                Images = table.Column<List<string>>(type: "text[]", nullable: false),
                dimensions_width = table.Column<double>(type: "double precision", nullable: false),
                dimensions_height = table.Column<double>(type: "double precision", nullable: false),
                dimensions_depth = table.Column<double>(type: "double precision", nullable: false),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_products", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "users",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                FirstName = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                LastName = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                MaidenName = table.Column<string>(type: "text", nullable: true),
                Age = table.Column<int>(type: "integer", nullable: false),
                Gender = table.Column<string>(type: "character varying(20)", maxLength: 20, nullable: false),
                Email = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                Phone = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: false),
                Username = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                BirthDate = table.Column<DateOnly>(type: "date", nullable: false),
                Image = table.Column<string>(type: "text", nullable: false),
                BloodGroup = table.Column<string>(type: "text", nullable: true),
                Height = table.Column<double>(type: "double precision", nullable: true),
                Weight = table.Column<double>(type: "double precision", nullable: true),
                EyeColor = table.Column<string>(type: "text", nullable: true),
                University = table.Column<string>(type: "text", nullable: true),
                Role = table.Column<string>(type: "text", nullable: true),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                address_street = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                address_city = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                address_state = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                address_state_code = table.Column<string>(type: "character varying(4)", maxLength: 4, nullable: false),
                address_postal_code = table.Column<string>(type: "character varying(16)", maxLength: 16, nullable: false),
                address_country = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: false),
                address_lat = table.Column<double>(type: "double precision", nullable: true),
                address_lng = table.Column<double>(type: "double precision", nullable: true),
                company_name = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: true),
                company_department = table.Column<string>(type: "character varying(80)", maxLength: 80, nullable: true),
                company_title = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: true),
                hair_color = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: true),
                hair_type = table.Column<string>(type: "character varying(40)", maxLength: 40, nullable: true)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_users", x => x.Id);
            });

        migrationBuilder.CreateTable(
            name: "product_reviews",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                ProductId = table.Column<int>(type: "integer", nullable: false),
                Rating = table.Column<int>(type: "integer", nullable: false),
                Comment = table.Column<string>(type: "character varying(600)", maxLength: 600, nullable: false),
                Date = table.Column<DateOnly>(type: "date", nullable: false),
                ReviewerName = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                ReviewerEmail = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_product_reviews", x => x.Id);
                table.ForeignKey(
                    name: "FK_product_reviews_products_ProductId",
                    column: x => x.ProductId,
                    principalTable: "products",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "carts",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Total = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: false),
                DiscountedTotal = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: false),
                TotalProducts = table.Column<int>(type: "integer", nullable: false),
                TotalQuantity = table.Column<int>(type: "integer", nullable: false),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                UserId = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_carts", x => x.Id);
                table.ForeignKey(
                    name: "FK_carts_users_UserId",
                    column: x => x.UserId,
                    principalTable: "users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "posts",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                Title = table.Column<string>(type: "character varying(240)", maxLength: 240, nullable: false),
                Body = table.Column<string>(type: "text", nullable: false),
                Tags = table.Column<List<string>>(type: "text[]", nullable: false),
                Likes = table.Column<int>(type: "integer", nullable: false),
                Dislikes = table.Column<int>(type: "integer", nullable: false),
                Views = table.Column<int>(type: "integer", nullable: false),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                UserId = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_posts", x => x.Id);
                table.ForeignKey(
                    name: "FK_posts_users_UserId",
                    column: x => x.UserId,
                    principalTable: "users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "todos",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                task = table.Column<string>(type: "character varying(240)", maxLength: 240, nullable: false),
                Completed = table.Column<bool>(type: "boolean", nullable: false),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false),
                UserId = table.Column<int>(type: "integer", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_todos", x => x.Id);
                table.ForeignKey(
                    name: "FK_todos_users_UserId",
                    column: x => x.UserId,
                    principalTable: "users",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "cart_items",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                CartId = table.Column<int>(type: "integer", nullable: false),
                ProductId = table.Column<int>(type: "integer", nullable: false),
                Title = table.Column<string>(type: "character varying(200)", maxLength: 200, nullable: false),
                Price = table.Column<decimal>(type: "numeric(10,2)", precision: 10, scale: 2, nullable: false),
                Quantity = table.Column<int>(type: "integer", nullable: false),
                Total = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: false),
                DiscountedTotal = table.Column<decimal>(type: "numeric(12,2)", precision: 12, scale: 2, nullable: false),
                Thumbnail = table.Column<string>(type: "text", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_cart_items", x => x.Id);
                table.ForeignKey(
                    name: "FK_cart_items_carts_CartId",
                    column: x => x.CartId,
                    principalTable: "carts",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateTable(
            name: "comments",
            columns: table => new
            {
                Id = table.Column<int>(type: "integer", nullable: false)
                    .Annotation("Npgsql:ValueGenerationStrategy", NpgsqlValueGenerationStrategy.IdentityByDefaultColumn),
                PostId = table.Column<int>(type: "integer", nullable: false),
                Name = table.Column<string>(type: "character varying(120)", maxLength: 120, nullable: false),
                Email = table.Column<string>(type: "character varying(160)", maxLength: 160, nullable: false),
                Body = table.Column<string>(type: "text", nullable: false),
                CreatedAt = table.Column<DateTimeOffset>(type: "timestamp with time zone", nullable: false)
            },
            constraints: table =>
            {
                table.PrimaryKey("PK_comments", x => x.Id);
                table.ForeignKey(
                    name: "FK_comments_posts_PostId",
                    column: x => x.PostId,
                    principalTable: "posts",
                    principalColumn: "Id",
                    onDelete: ReferentialAction.Cascade);
            });

        migrationBuilder.CreateIndex(
            name: "IX_cart_items_CartId",
            table: "cart_items",
            column: "CartId");

        migrationBuilder.CreateIndex(
            name: "IX_carts_CreatedAt",
            table: "carts",
            column: "CreatedAt");

        migrationBuilder.CreateIndex(
            name: "IX_carts_UserId",
            table: "carts",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_comments_PostId",
            table: "comments",
            column: "PostId");

        migrationBuilder.CreateIndex(
            name: "IX_posts_CreatedAt",
            table: "posts",
            column: "CreatedAt");

        migrationBuilder.CreateIndex(
            name: "IX_posts_UserId",
            table: "posts",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_product_reviews_ProductId",
            table: "product_reviews",
            column: "ProductId");

        migrationBuilder.CreateIndex(
            name: "IX_products_Category",
            table: "products",
            column: "Category");

        migrationBuilder.CreateIndex(
            name: "IX_products_CreatedAt",
            table: "products",
            column: "CreatedAt");

        migrationBuilder.CreateIndex(
            name: "IX_products_Price",
            table: "products",
            column: "Price");

        migrationBuilder.CreateIndex(
            name: "IX_products_Rating",
            table: "products",
            column: "Rating");

        migrationBuilder.CreateIndex(
            name: "IX_todos_Completed",
            table: "todos",
            column: "Completed");

        migrationBuilder.CreateIndex(
            name: "IX_todos_CreatedAt",
            table: "todos",
            column: "CreatedAt");

        migrationBuilder.CreateIndex(
            name: "IX_todos_UserId",
            table: "todos",
            column: "UserId");

        migrationBuilder.CreateIndex(
            name: "IX_users_CreatedAt",
            table: "users",
            column: "CreatedAt");

        migrationBuilder.CreateIndex(
            name: "IX_users_Email",
            table: "users",
            column: "Email",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_users_Username",
            table: "users",
            column: "Username",
            unique: true);

        migrationBuilder.CreateIndex(
            name: "IX_users_address_state",
            table: "users",
            column: "address_state");
    }

    /// <inheritdoc />
    protected override void Down(MigrationBuilder migrationBuilder)
    {
        migrationBuilder.DropTable(
            name: "cart_items");

        migrationBuilder.DropTable(
            name: "comments");

        migrationBuilder.DropTable(
            name: "product_reviews");

        migrationBuilder.DropTable(
            name: "todos");

        migrationBuilder.DropTable(
            name: "carts");

        migrationBuilder.DropTable(
            name: "posts");

        migrationBuilder.DropTable(
            name: "products");

        migrationBuilder.DropTable(
            name: "users");
    }
}
