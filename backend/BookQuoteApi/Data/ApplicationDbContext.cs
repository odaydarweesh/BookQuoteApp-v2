using Microsoft.EntityFrameworkCore;
using BookQuoteApi.Models;

namespace BookQuoteApi.Data
{
    public class ApplicationDbContext : DbContext
    {
        public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
            : base(options)
        {
        }

        public DbSet<User> Users { get; set; } = null!;
        public DbSet<Book> Books { get; set; } = null!;
        public DbSet<Quote> Quotes { get; set; } = null!;
        public DbSet<Collection> Collections { get; set; } = null!;
        public DbSet<CollectionBook> CollectionBooks { get; set; } = null!;
        public DbSet<CollectionQuote> CollectionQuotes { get; set; } = null!;


        protected override void OnModelCreating(ModelBuilder modelBuilder)
        {
            base.OnModelCreating(modelBuilder);

            modelBuilder.Entity<User>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).ValueGeneratedOnAdd();
                entity.Property(e => e.Username).IsRequired().HasMaxLength(50);
                entity.Property(e => e.Email).IsRequired().HasMaxLength(100);
                entity.Property(e => e.PasswordHash).IsRequired();
                entity.Property(e => e.CreatedAt).HasDefaultValueSql("CURRENT_TIMESTAMP");
                entity.HasIndex(e => e.Username).IsUnique();
                entity.HasIndex(e => e.Email).IsUnique();
            });

            modelBuilder.Entity<Book>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).ValueGeneratedOnAdd();
                entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
                entity.Property(e => e.Author).IsRequired().HasMaxLength(100);
                entity.Property(e => e.PublishedDate).IsRequired();

                entity.HasOne(e => e.User)
                    .WithMany(u => u.Books)
                    .HasForeignKey(e => e.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<Quote>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).ValueGeneratedOnAdd();
                entity.Property(e => e.Text).IsRequired().HasMaxLength(500);
                entity.Property(e => e.Author).HasMaxLength(100);

                entity.HasOne(e => e.User)
                    .WithMany(u => u.Quotes)
                    .HasForeignKey(e => e.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            modelBuilder.Entity<Collection>(entity =>
            {
                entity.HasKey(e => e.Id);
                entity.Property(e => e.Id).ValueGeneratedOnAdd();
                entity.Property(e => e.Name).IsRequired().HasMaxLength(100);
                entity.Property(e => e.Description).HasMaxLength(500);

                entity.HasOne(e => e.User)
                    .WithMany()
                    .HasForeignKey(e => e.UserId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Configure CollectionBook many-to-many relationship
            modelBuilder.Entity<CollectionBook>(entity =>
            {
                entity.HasKey(cb => new { cb.CollectionId, cb.BookId });

                entity.HasOne(cb => cb.Collection)
                    .WithMany(c => c.CollectionBooks)
                    .HasForeignKey(cb => cb.CollectionId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(cb => cb.Book)
                    .WithMany()
                    .HasForeignKey(cb => cb.BookId)
                    .OnDelete(DeleteBehavior.Cascade);
            });

            // Configure CollectionQuote many-to-many relationship
            modelBuilder.Entity<CollectionQuote>(entity =>
            {
                entity.HasKey(cq => new { cq.CollectionId, cq.QuoteId });

                entity.HasOne(cq => cq.Collection)
                    .WithMany(c => c.CollectionQuotes)
                    .HasForeignKey(cq => cq.CollectionId)
                    .OnDelete(DeleteBehavior.Cascade);

                entity.HasOne(cq => cq.Quote)
                    .WithMany()
                    .HasForeignKey(cq => cq.QuoteId)
                    .OnDelete(DeleteBehavior.Cascade);
            });
        }
    }
}
