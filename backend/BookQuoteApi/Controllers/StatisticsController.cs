using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BookQuoteApi.Data;
using System.Security.Claims;

namespace BookQuoteApi.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class StatisticsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public StatisticsController(ApplicationDbContext context)
        {
            _context = context;
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.Parse(userIdClaim ?? "0");
        }

        // GET: api/Statistics
        [HttpGet]
        public async Task<ActionResult<StatisticsDto>> GetStatistics()
        {
            try
            {
                var userId = GetCurrentUserId();
                var now = DateTime.UtcNow;
                var lastWeek = now.AddDays(-7);
                var lastMonth = now.AddDays(-30);

                // Total counts
                var totalBooks = await _context.Books.CountAsync(b => b.UserId == userId);
                var totalQuotes = await _context.Quotes.CountAsync(q => q.UserId == userId);
                var totalCollections = await _context.Collections.CountAsync(c => c.UserId == userId);

                // Top authors (top 5) - use client-side evaluation for complex grouping
                var allBooks = await _context.Books
                    .Where(b => b.UserId == userId)
                    .Select(b => new { b.Author, b.CreatedAt })
                    .ToListAsync();

                var topAuthors = allBooks
                    .GroupBy(b => b.Author)
                    .Select(g => new AuthorCount { Author = g.Key, Count = g.Count() })
                    .OrderByDescending(a => a.Count)
                    .Take(5)
                    .ToList();

                // Recent activity
                var booksLastWeek = await _context.Books
                    .CountAsync(b => b.UserId == userId && b.CreatedAt >= lastWeek);
                var quotesLastWeek = await _context.Quotes
                    .CountAsync(q => q.UserId == userId && q.CreatedAt >= lastWeek);
                var booksLastMonth = await _context.Books
                    .CountAsync(b => b.UserId == userId && b.CreatedAt >= lastMonth);
                var quotesLastMonth = await _context.Quotes
                    .CountAsync(q => q.UserId == userId && q.CreatedAt >= lastMonth);

                // Books per month (last 6 months) - use client-side evaluation
                var sixMonthsAgo = now.AddMonths(-6);
                
                var booksPerMonth = allBooks
                    .Where(b => b.CreatedAt >= sixMonthsAgo)
                    .GroupBy(b => new { b.CreatedAt.Year, b.CreatedAt.Month })
                    .Select(g => new MonthlyCount
                    {
                        Year = g.Key.Year,
                        Month = g.Key.Month,
                        Count = g.Count()
                    })
                    .OrderBy(m => m.Year)
                    .ThenBy(m => m.Month)
                    .ToList();

                // Quotes per month (last 6 months) - use client-side evaluation
                var allQuotes = await _context.Quotes
                    .Where(q => q.UserId == userId)
                    .Select(q => new { q.CreatedAt })
                    .ToListAsync();

                var quotesPerMonth = allQuotes
                    .Where(q => q.CreatedAt >= sixMonthsAgo)
                    .GroupBy(q => new { q.CreatedAt.Year, q.CreatedAt.Month })
                    .Select(g => new MonthlyCount
                    {
                        Year = g.Key.Year,
                        Month = g.Key.Month,
                        Count = g.Count()
                    })
                    .OrderBy(m => m.Year)
                    .ThenBy(m => m.Month)
                    .ToList();

                var result = new StatisticsDto
                {
                    TotalBooks = totalBooks,
                    TotalQuotes = totalQuotes,
                    TotalCollections = totalCollections,
                    TopAuthors = topAuthors,
                    RecentActivity = new RecentActivityDto
                    {
                        BooksLastWeek = booksLastWeek,
                        QuotesLastWeek = quotesLastWeek,
                        BooksLastMonth = booksLastMonth,
                        QuotesLastMonth = quotesLastMonth
                    },
                    BooksPerMonth = booksPerMonth,
                    QuotesPerMonth = quotesPerMonth
                };

                return Ok(result);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in GetStatistics: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                return StatusCode(500, new { error = ex.Message, stackTrace = ex.StackTrace });
            }
        }
    }

    // DTOs for Statistics
    public class StatisticsDto
    {
        public int TotalBooks { get; set; }
        public int TotalQuotes { get; set; }
        public int TotalCollections { get; set; }
        public List<AuthorCount> TopAuthors { get; set; } = new();
        public RecentActivityDto RecentActivity { get; set; } = new();
        public List<MonthlyCount> BooksPerMonth { get; set; } = new();
        public List<MonthlyCount> QuotesPerMonth { get; set; } = new();
    }

    public class AuthorCount
    {
        public string Author { get; set; } = string.Empty;
        public int Count { get; set; }
    }

    public class RecentActivityDto
    {
        public int BooksLastWeek { get; set; }
        public int QuotesLastWeek { get; set; }
        public int BooksLastMonth { get; set; }
        public int QuotesLastMonth { get; set; }
    }

    public class MonthlyCount
    {
        public int Year { get; set; }
        public int Month { get; set; }
        public int Count { get; set; }
    }
}
