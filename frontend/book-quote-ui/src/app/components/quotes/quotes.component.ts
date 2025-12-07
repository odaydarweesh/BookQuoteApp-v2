import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { QuotesService, Quote } from '../../services/quotes.service';
import { DialogService } from '../../services/dialog.service';
import { FilterService } from '../../services/filter.service';
import { ToastrService } from 'ngx-toastr';
import { QuoteDialogComponent } from './quote-dialog/quote-dialog.component';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-quotes',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './quotes.component.html',
    styleUrls: ['./quotes.component.css']
})
export class QuotesComponent implements OnInit, OnDestroy {
    quotes: Quote[] = [];
    filteredQuotes: Quote[] = [];
    isLoading = false;
    private filterSubscription?: Subscription;

    constructor(
        private quotesService: QuotesService,
        private dialogService: DialogService,
        private filterService: FilterService,
        private toastr: ToastrService
    ) { }

    ngOnInit(): void {
        this.loadQuotes();
        // Subscribe to filter changes
        this.filterSubscription = this.filterService.filters$.subscribe(() => {
            this.applyFilters();
        });
    }

    ngOnDestroy(): void {
        if (this.filterSubscription) {
            this.filterSubscription.unsubscribe();
        }
    }

    loadQuotes(): void {
        this.isLoading = true;
        this.quotesService.getQuotes().subscribe({
            next: (quotes) => {
                this.quotes = quotes;
                this.applyFilters();
                this.isLoading = false;
            },
            error: (err) => {
                console.error('Error loading quotes', err);
                this.toastr.error('Failed to load quotes. Please try again.', 'Error');
                this.isLoading = false;
            }
        });
    }

    applyFilters(): void {
        this.filteredQuotes = this.filterService.filterQuotes(this.quotes);
    }

    openCreateDialog(): void {
        const dialogRef = this.dialogService.open(QuoteDialogComponent, {
            mode: 'create'
        });

        dialogRef.subscribe((result) => {
            if (result) {
                this.loadQuotes();
            }
        });
    }

    openEditDialog(quote: Quote): void {
        const dialogRef = this.dialogService.open(QuoteDialogComponent, {
            mode: 'edit',
            quote: quote
        });

        dialogRef.subscribe((result) => {
            if (result) {
                this.loadQuotes();
            }
        });
    }

    deleteQuote(quote: Quote): void {
        if (confirm(`Are you sure you want to delete this quote by ${quote.author}?`)) {
            this.quotesService.deleteQuote(quote.id).subscribe({
                next: () => {
                    this.toastr.success('Quote deleted successfully!', 'Success');
                    this.loadQuotes();
                },
                error: (err) => {
                    console.error('Error deleting quote', err);
                    this.toastr.error('Failed to delete quote. Please try again.', 'Error');
                }
            });
        }
    }
}
