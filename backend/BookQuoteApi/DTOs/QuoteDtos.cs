using System.ComponentModel.DataAnnotations;

namespace BookQuoteApi.DTOs
{
    public class QuoteDto
    {
        public int Id { get; set; }
        public string Text { get; set; } = string.Empty;
        public string? Author { get; set; }
        public DateTime CreatedAt { get; set; }
    }

    public class CreateQuoteDto
    {
        [Required]
        [StringLength(500)]
        public string Text { get; set; } = string.Empty;

        [StringLength(100)]
        public string Author { get; set; } = string.Empty;
    }

    public class UpdateQuoteDto
    {
        [Required]
        [StringLength(500)]
        public string Text { get; set; } = string.Empty;

        [StringLength(100)]
        public string Author { get; set; } = string.Empty;
    }
}
