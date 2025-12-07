namespace BookQuoteApi.Models
{
    public class Collection
    {
        public int Id { get; set; }
        public string Name { get; set; } = string.Empty;
        public string? Description { get; set; }
        public int UserId { get; set; }
        public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
        public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

        // Navigation properties
        public User? User { get; set; }
        public ICollection<CollectionBook> CollectionBooks { get; set; } = new List<CollectionBook>();
        public ICollection<CollectionQuote> CollectionQuotes { get; set; } = new List<CollectionQuote>();
    }
}
