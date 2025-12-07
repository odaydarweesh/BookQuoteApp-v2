import { Component, Input, Output, EventEmitter, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { FilterService, FilterOptions } from '../../../services/filter.service';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-sidebar',
    standalone: true,
    imports: [CommonModule, FormsModule],
    templateUrl: './sidebar.component.html',
    styleUrls: ['./sidebar.component.scss']
})
export class SidebarComponent implements OnInit, OnDestroy {
    @Input() isOpen: boolean = true;
    @Output() toggleSidebar = new EventEmitter<void>();

    filters: FilterOptions;
    private subscription?: Subscription;

    categories = ['Fiction', 'Non-Fiction', 'Science', 'History', 'Biography', 'Philosophy', 'Poetry', 'Self-Help', 'Technology'];

    sortOptions = [
        { value: 'title', label: 'Title' },
        { value: 'author', label: 'Author' },
        { value: 'date', label: 'Date Added' }
    ];

    constructor(private filterService: FilterService) {
        this.filters = { ...this.filterService.currentFilters };
    }

    ngOnInit(): void {
        this.subscription = this.filterService.filters$.subscribe(filters => {
            this.filters = { ...filters };
        });
    }

    ngOnDestroy(): void {
        if (this.subscription) {
            this.subscription.unsubscribe();
        }
    }

    // Real-time search on every keystroke
    onSearchInput(): void {
        console.log('Search input:', this.filters.searchTerm);
        this.filterService.updateFilters({ searchTerm: this.filters.searchTerm });
    }

    clearSearch(): void {
        this.filters.searchTerm = '';
        this.filterService.updateFilters({ searchTerm: '' });
    }

    onCategoryChange(): void {
        console.log('Category changed:', this.filters.category);
        this.filterService.updateFilters({ category: this.filters.category });
    }

    onSortChange(): void {
        this.filterService.updateFilters({ sortBy: this.filters.sortBy });
    }

    setSortOrder(order: 'asc' | 'desc'): void {
        this.filters.sortOrder = order;
        this.filterService.updateFilters({ sortOrder: order });
    }

    resetFilters(): void {
        this.filterService.resetFilters();
    }

    toggle(): void {
        this.toggleSidebar.emit();
    }
}
