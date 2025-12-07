import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, Router } from '@angular/router';
import { CollectionsService, CollectionItems } from '../../../services/collections.service';
import { BooksService, Book } from '../../../services/books.service';
import { QuotesService, Quote } from '../../../services/quotes.service';
import { ToastrService } from 'ngx-toastr';

@Component({
    selector: 'app-collection-detail',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './collection-detail.component.html',
    styleUrls: ['./collection-detail.component.scss']
})
export class CollectionDetailComponent implements OnInit {
    collectionId: number = 0;
    collection: CollectionItems | null = null;
    isLoading = false;

    // For adding items
    showAddBookModal = false;
    showAddQuoteModal = false;
    availableBooks: Book[] = [];
    availableQuotes: Quote[] = [];
    loadingBooks = false;
    loadingQuotes = false;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private collectionsService: CollectionsService,
        private booksService: BooksService,
        private quotesService: QuotesService,
        private toastr: ToastrService
    ) { }

    ngOnInit(): void {
        this.route.params.subscribe(params => {
            this.collectionId = +params['id'];
            this.loadCollectionItems();
        });
    }

    loadCollectionItems(): void {
        this.isLoading = true;
        this.collectionsService.getCollectionItems(this.collectionId).subscribe({
            next: (data) => {
                this.collection = data;
                this.isLoading = false;
            },
            error: (error) => {
                console.error('Error loading collection items:', error);
                this.toastr.error('Failed to load collection details.', 'Error');
                this.isLoading = false;
                this.router.navigate(['/collections']);
            }
        });
    }

    goBack(): void {
        this.router.navigate(['/collections']);
    }

    // Add Book Modal
    openAddBookModal(): void {
        this.showAddBookModal = true;
        this.loadAvailableBooks();
    }

    closeAddBookModal(): void {
        this.showAddBookModal = false;
    }

    loadAvailableBooks(): void {
        this.loadingBooks = true;
        this.booksService.getBooks().subscribe({
            next: (books) => {
                // Filter out books already in collection
                const existingBookIds = this.collection?.books?.map(b => b.id) || [];
                this.availableBooks = books.filter(b => !existingBookIds.includes(b.id));
                this.loadingBooks = false;
            },
            error: (error) => {
                console.error('Error loading books:', error);
                this.toastr.error('Failed to load books.', 'Error');
                this.loadingBooks = false;
            }
        });
    }

    addBookToCollection(bookId: number): void {
        this.collectionsService.addBookToCollection(this.collectionId, bookId).subscribe({
            next: () => {
                this.toastr.success('Book added to collection!', 'Success');
                this.closeAddBookModal();
                this.loadCollectionItems();
            },
            error: (error) => {
                console.error('Error adding book:', error);
                this.toastr.error('Failed to add book to collection.', 'Error');
            }
        });
    }

    removeBookFromCollection(bookId: number): void {
        if (confirm('Are you sure you want to remove this book from the collection?')) {
            this.collectionsService.removeBookFromCollection(this.collectionId, bookId).subscribe({
                next: () => {
                    this.toastr.success('Book removed from collection!', 'Success');
                    this.loadCollectionItems();
                },
                error: (error) => {
                    console.error('Error removing book:', error);
                    this.toastr.error('Failed to remove book from collection.', 'Error');
                }
            });
        }
    }

    // Add Quote Modal
    openAddQuoteModal(): void {
        this.showAddQuoteModal = true;
        this.loadAvailableQuotes();
    }

    closeAddQuoteModal(): void {
        this.showAddQuoteModal = false;
    }

    loadAvailableQuotes(): void {
        this.loadingQuotes = true;
        this.quotesService.getQuotes().subscribe({
            next: (quotes) => {
                // Filter out quotes already in collection
                const existingQuoteIds = this.collection?.quotes?.map(q => q.id) || [];
                this.availableQuotes = quotes.filter(q => !existingQuoteIds.includes(q.id));
                this.loadingQuotes = false;
            },
            error: (error) => {
                console.error('Error loading quotes:', error);
                this.toastr.error('Failed to load quotes.', 'Error');
                this.loadingQuotes = false;
            }
        });
    }

    addQuoteToCollection(quoteId: number): void {
        this.collectionsService.addQuoteToCollection(this.collectionId, quoteId).subscribe({
            next: () => {
                this.toastr.success('Quote added to collection!', 'Success');
                this.closeAddQuoteModal();
                this.loadCollectionItems();
            },
            error: (error) => {
                console.error('Error adding quote:', error);
                this.toastr.error('Failed to add quote to collection.', 'Error');
            }
        });
    }

    removeQuoteFromCollection(quoteId: number): void {
        if (confirm('Are you sure you want to remove this quote from the collection?')) {
            this.collectionsService.removeQuoteFromCollection(this.collectionId, quoteId).subscribe({
                next: () => {
                    this.toastr.success('Quote removed from collection!', 'Success');
                    this.loadCollectionItems();
                },
                error: (error) => {
                    console.error('Error removing quote:', error);
                    this.toastr.error('Failed to remove quote from collection.', 'Error');
                }
            });
        }
    }
}
