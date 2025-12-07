namespace BookQuoteApi.Models
{
    public class CollectionQuote
    {
        public int CollectionId { get; set; }
        public Collection? Collection { get; set; }

        public int QuoteId { get; set; }
        public Quote? Quote { get; set; }

        public DateTime AddedAt { get; set; } = DateTime.UtcNow;
    }
}
