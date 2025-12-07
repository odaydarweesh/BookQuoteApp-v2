using System.ComponentModel.DataAnnotations;

namespace BookQuoteApi.DTOs
{
    public class UserProfileDto
    {
        public int Id { get; set; }
        public string Username { get; set; } = string.Empty;
        public string Email { get; set; } = string.Empty;
        public DateTime CreatedAt { get; set; }
        public int BooksCount { get; set; }
        public int QuotesCount { get; set; }
    }

    public class ChangePasswordDto
    {
        [Required]
        public string OldPassword { get; set; } = string.Empty;

        [Required]
        [MinLength(6)]
        public string NewPassword { get; set; } = string.Empty;

        [Required]
        [Compare("NewPassword")]
        public string ConfirmPassword { get; set; } = string.Empty;
    }

    public class UserDataExportDto
    {
        public UserProfileDto Profile { get; set; } = null!;
        public List<BookDto> Books { get; set; } = new();
        public List<QuoteDto> Quotes { get; set; } = new();
        public DateTime ExportedAt { get; set; }
    }
}
