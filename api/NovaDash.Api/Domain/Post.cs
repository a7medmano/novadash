namespace NovaDash.Api.Domain;

public class Post
{
    public int Id { get; set; }
    public string Title { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public List<string> Tags { get; set; } = [];
    public int Likes { get; set; }
    public int Dislikes { get; set; }
    public int Views { get; set; }
    public DateTimeOffset CreatedAt { get; set; }

    public int UserId { get; set; }
    public User? User { get; set; }

    public List<Comment> Comments { get; set; } = [];
}

public class Comment
{
    public int Id { get; set; }
    public int PostId { get; set; }
    public Post? Post { get; set; }
    public string Name { get; set; } = string.Empty;
    public string Email { get; set; } = string.Empty;
    public string Body { get; set; } = string.Empty;
    public DateTimeOffset CreatedAt { get; set; }
}

public class Todo
{
    public int Id { get; set; }
    public string Task { get; set; } = string.Empty;
    public bool Completed { get; set; }
    public DateTimeOffset CreatedAt { get; set; }

    public int UserId { get; set; }
    public User? User { get; set; }
}
