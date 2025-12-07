import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { BooksService, Book } from '../../services/books.service';
import { DialogService } from '../../services/dialog.service';
import { FilterService } from '../../services/filter.service';
import { ToastrService } from 'ngx-toastr';
import { BookDialogComponent } from './book-dialog/book-dialog.component';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-books',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './books.component.html',
    styleUrls: ['./books.component.css']
})
export class BooksComponent implements OnInit, OnDestroy {
    books: Book[] = [];
    filteredBooks: Book[] = [];
    isLoading: boolean = false;
    private filterSubscription?: Subscription;

    constructor(
        private booksService: BooksService,
        private dialogService: DialogService,
        private filterService: FilterService,
        private toastr: ToastrService
    ) { }

    ngOnInit(): void {
        this.loadBooks();
        // Subscribe to filter changes
        this.filterSubscription = this.filterService.filters$.subscribe((filters) => {
            console.log('Books: Filter changed', filters);
            this.applyFilters();
        });
    }

    ngOnDestroy(): void {
        if (this.filterSubscription) {
            this.filterSubscription.unsubscribe();
        }
    }

    loadBooks(): void {
        this.isLoading = true;
        this.booksService.getBooks().subscribe({
            next: (books) => {
                this.books = books;
                console.log('Books loaded:', books.length);
                this.applyFilters();
                this.isLoading = false;
            },
            error: (error) => {
                console.error('Error loading books:', error);
                this.toastr.error('Failed to load books. Please try again.', 'Error');
                this.isLoading = false;
            }
        });
    }

    applyFilters(): void {
        console.log('Applying filters, books count:', this.books.length);
        this.filteredBooks = this.filterService.filterBooks(this.books);
        console.log('Filtered books count:', this.filteredBooks.length);
    }

    openCreateDialog(): void {
        const dialogRef = this.dialogService.open(BookDialogComponent, {
            mode: 'create'
        });

        dialogRef.subscribe((result) => {
            if (result) {
                this.loadBooks();
            }
        });
    }

    openEditDialog(book: Book): void {
        const dialogRef = this.dialogService.open(BookDialogComponent, {
            mode: 'edit',
            book: book
        });

        dialogRef.subscribe((result) => {
            if (result) {
                this.loadBooks();
            }
        });
    }

    deleteBook(book: Book): void {
        if (confirm(`Are you sure you want to delete "${book.title}"?`)) {
            this.booksService.deleteBook(book.id).subscribe({
                next: () => {
                    this.toastr.success('Book deleted successfully!', 'Success');
                    this.loadBooks();
                },
                error: (error) => {
                    console.error('Error deleting book:', error);
                    this.toastr.error('Failed to delete book. Please try again.', 'Error');
                }
            });
        }
    }
}
