using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using BookQuoteApi.Data;
using BookQuoteApi.Models;
using BookQuoteApi.DTOs;
using System.Security.Claims;

namespace BookQuoteApi.Controllers
{
    [Authorize]
    [ApiController]
    [Route("api/[controller]")]
    public class CollectionsController : ControllerBase
    {
        private readonly ApplicationDbContext _context;

        public CollectionsController(ApplicationDbContext context)
        {
            _context = context;
        }

        private int GetCurrentUserId()
        {
            var userIdClaim = User.FindFirst(ClaimTypes.NameIdentifier)?.Value;
            return int.Parse(userIdClaim ?? "0");
        }

        // GET: api/Collections
        [HttpGet]
        public async Task<ActionResult<IEnumerable<CollectionDto>>> GetCollections()
        {
            var userId = GetCurrentUserId();

            var collections = await _context.Collections
                .Where(c => c.UserId == userId)
                .Include(c => c.CollectionBooks)
                .Include(c => c.CollectionQuotes)
                .Select(c => new CollectionDto
                {
                    Id = c.Id,
                    Name = c.Name,
                    Description = c.Description,
                    UserId = c.UserId,
                    CreatedAt = c.CreatedAt,
                    UpdatedAt = c.UpdatedAt,
                    BooksCount = c.CollectionBooks.Count,
                    QuotesCount = c.CollectionQuotes.Count
                })
                .ToListAsync();

            return Ok(collections);
        }

        // GET: api/Collections/5
        [HttpGet("{id}")]
        public async Task<ActionResult<CollectionDto>> GetCollection(int id)
        {
            var userId = GetCurrentUserId();

            var collection = await _context.Collections
                .Where(c => c.Id == id && c.UserId == userId)
                .Include(c => c.CollectionBooks)
                .Include(c => c.CollectionQuotes)
                .Select(c => new CollectionDto
                {
                    Id = c.Id,
                    Name = c.Name,
                    Description = c.Description,
                    UserId = c.UserId,
                    CreatedAt = c.CreatedAt,
                    UpdatedAt = c.UpdatedAt,
                    BooksCount = c.CollectionBooks.Count,
                    QuotesCount = c.CollectionQuotes.Count
                })
                .FirstOrDefaultAsync();

            if (collection == null)
            {
                return NotFound();
            }

            return Ok(collection);
        }

        // GET: api/Collections/5/items
        [HttpGet("{id}/items")]
        public async Task<ActionResult<CollectionItemsDto>> GetCollectionItems(int id)
        {
            var userId = GetCurrentUserId();

            var collection = await _context.Collections
                .Where(c => c.Id == id && c.UserId == userId)
                .Include(c => c.CollectionBooks)
                    .ThenInclude(cb => cb.Book)
                .Include(c => c.CollectionQuotes)
                    .ThenInclude(cq => cq.Quote)
                .FirstOrDefaultAsync();

            if (collection == null)
            {
                return NotFound();
            }

            var result = new CollectionItemsDto
            {
                Id = collection.Id,
                Name = collection.Name,
                Description = collection.Description,
                Books = collection.CollectionBooks
                    .Where(cb => cb.Book != null)
                    .Select(cb => new BookDto
                    {
                        Id = cb.Book!.Id,
                        Title = cb.Book.Title,
                        Author = cb.Book.Author,
                        PublishedDate = cb.Book.PublishedDate,
                        CreatedAt = cb.Book.CreatedAt
                    })
                    .ToList(),
                Quotes = collection.CollectionQuotes
                    .Where(cq => cq.Quote != null)
                    .Select(cq => new QuoteDto
                    {
                        Id = cq.Quote!.Id,
                        Text = cq.Quote.Text,
                        Author = cq.Quote.Author,
                        CreatedAt = cq.Quote.CreatedAt
                    })
                    .ToList()
            };

            return Ok(result);
        }

        // POST: api/Collections
        [HttpPost]
        public async Task<ActionResult<CollectionDto>> CreateCollection(CreateCollectionDto dto)
        {
            try
            {
                var userId = GetCurrentUserId();

                var collection = new Collection
                {
                    Name = dto.Name,
                    Description = dto.Description,
                    UserId = userId,
                    CreatedAt = DateTime.UtcNow,
                    UpdatedAt = DateTime.UtcNow
                };

                _context.Collections.Add(collection);
                await _context.SaveChangesAsync();

                var result = new CollectionDto
                {
                    Id = collection.Id,
                    Name = collection.Name,
                    Description = collection.Description,
                    UserId = collection.UserId,
                    CreatedAt = collection.CreatedAt,
                    UpdatedAt = collection.UpdatedAt,
                    BooksCount = 0,
                    QuotesCount = 0
                };

                return CreatedAtAction(nameof(GetCollection), new { id = collection.Id }, result);
            }
            catch (Exception ex)
            {
                Console.WriteLine($"Error in CreateCollection: {ex.Message}");
                Console.WriteLine($"Stack trace: {ex.StackTrace}");
                return StatusCode(500, new { error = ex.Message, stackTrace = ex.StackTrace });
            }
        }

        // PUT: api/Collections/5
        [HttpPut("{id}")]
        public async Task<IActionResult> UpdateCollection(int id, UpdateCollectionDto dto)
        {
            var userId = GetCurrentUserId();

            var collection = await _context.Collections
                .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

            if (collection == null)
            {
                return NotFound();
            }

            collection.Name = dto.Name;
            collection.Description = dto.Description;
            collection.UpdatedAt = DateTime.UtcNow;

            await _context.SaveChangesAsync();

            return NoContent();
        }

        // DELETE: api/Collections/5
        [HttpDelete("{id}")]
        public async Task<IActionResult> DeleteCollection(int id)
        {
            var userId = GetCurrentUserId();

            var collection = await _context.Collections
                .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

            if (collection == null)
            {
                return NotFound();
            }

            _context.Collections.Remove(collection);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // POST: api/Collections/5/books/3
        [HttpPost("{id}/books/{bookId}")]
        public async Task<IActionResult> AddBookToCollection(int id, int bookId)
        {
            var userId = GetCurrentUserId();

            var collection = await _context.Collections
                .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

            if (collection == null)
            {
                return NotFound("Collection not found");
            }

            var book = await _context.Books
                .FirstOrDefaultAsync(b => b.Id == bookId && b.UserId == userId);

            if (book == null)
            {
                return NotFound("Book not found");
            }

            var exists = await _context.CollectionBooks
                .AnyAsync(cb => cb.CollectionId == id && cb.BookId == bookId);

            if (exists)
            {
                return BadRequest("Book already in collection");
            }

            var collectionBook = new CollectionBook
            {
                CollectionId = id,
                BookId = bookId,
                AddedAt = DateTime.UtcNow
            };

            _context.CollectionBooks.Add(collectionBook);
            await _context.SaveChangesAsync();

            return Ok();
        }

        // DELETE: api/Collections/5/books/3
        [HttpDelete("{id}/books/{bookId}")]
        public async Task<IActionResult> RemoveBookFromCollection(int id, int bookId)
        {
            var userId = GetCurrentUserId();

            var collection = await _context.Collections
                .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

            if (collection == null)
            {
                return NotFound();
            }

            var collectionBook = await _context.CollectionBooks
                .FirstOrDefaultAsync(cb => cb.CollectionId == id && cb.BookId == bookId);

            if (collectionBook == null)
            {
                return NotFound("Book not in collection");
            }

            _context.CollectionBooks.Remove(collectionBook);
            await _context.SaveChangesAsync();

            return NoContent();
        }

        // POST: api/Collections/5/quotes/3
        [HttpPost("{id}/quotes/{quoteId}")]
        public async Task<IActionResult> AddQuoteToCollection(int id, int quoteId)
        {
            var userId = GetCurrentUserId();

            var collection = await _context.Collections
                .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

            if (collection == null)
            {
                return NotFound("Collection not found");
            }

            var quote = await _context.Quotes
                .FirstOrDefaultAsync(q => q.Id == quoteId && q.UserId == userId);

            if (quote == null)
            {
                return NotFound("Quote not found");
            }

            var exists = await _context.CollectionQuotes
                .AnyAsync(cq => cq.CollectionId == id && cq.QuoteId == quoteId);

            if (exists)
            {
                return BadRequest("Quote already in collection");
            }

            var collectionQuote = new CollectionQuote
            {
                CollectionId = id,
                QuoteId = quoteId,
                AddedAt = DateTime.UtcNow
            };

            _context.CollectionQuotes.Add(collectionQuote);
            await _context.SaveChangesAsync();

            return Ok();
        }

        // DELETE: api/Collections/5/quotes/3
        [HttpDelete("{id}/quotes/{quoteId}")]
        public async Task<IActionResult> RemoveQuoteFromCollection(int id, int quoteId)
        {
            var userId = GetCurrentUserId();

            var collection = await _context.Collections
                .FirstOrDefaultAsync(c => c.Id == id && c.UserId == userId);

            if (collection == null)
            {
                return NotFound();
            }

            var collectionQuote = await _context.CollectionQuotes
                .FirstOrDefaultAsync(cq => cq.CollectionId == id && cq.QuoteId == quoteId);

            if (collectionQuote == null)
            {
                return NotFound("Quote not in collection");
            }

            _context.CollectionQuotes.Remove(collectionQuote);
            await _context.SaveChangesAsync();

            return NoContent();
        }
    }
}
