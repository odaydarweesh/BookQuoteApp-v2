import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';

export interface FilterOptions {
    searchTerm: string;
    category: string;
    status: string;
    rating: number;
    sortBy: string;
    sortOrder: 'asc' | 'desc';
}

@Injectable({
    providedIn: 'root'
})
export class FilterService {
    private defaultFilters: FilterOptions = {
        searchTerm: '',
        category: '',
        status: '',
        rating: 0,
        sortBy: 'title',
        sortOrder: 'asc'
    };

    private filtersSubject = new BehaviorSubject<FilterOptions>(this.defaultFilters);
    public filters$: Observable<FilterOptions> = this.filtersSubject.asObservable();

    get currentFilters(): FilterOptions {
        return this.filtersSubject.getValue();
    }

    updateFilters(filters: Partial<FilterOptions>): void {
        const updatedFilters = { ...this.currentFilters, ...filters };
        this.filtersSubject.next(updatedFilters);
    }

    resetFilters(): void {
        this.filtersSubject.next(this.defaultFilters);
    }

    // Helper method to filter books
    filterBooks<T extends { title: string; author: string }>(items: T[]): T[] {
        const filters = this.currentFilters;
        let result = [...items];

        // Search filter
        if (filters.searchTerm) {
            const searchLower = filters.searchTerm.toLowerCase();
            result = result.filter(item =>
                item.title.toLowerCase().includes(searchLower) ||
                item.author.toLowerCase().includes(searchLower)
            );
        }

        // Sort
        result.sort((a, b) => {
            let valueA: any, valueB: any;

            switch (filters.sortBy) {
                case 'title':
                    valueA = a.title.toLowerCase();
                    valueB = b.title.toLowerCase();
                    break;
                case 'author':
                    valueA = a.author.toLowerCase();
                    valueB = b.author.toLowerCase();
                    break;
                default:
                    valueA = a.title.toLowerCase();
                    valueB = b.title.toLowerCase();
            }

            if (filters.sortOrder === 'asc') {
                return valueA < valueB ? -1 : valueA > valueB ? 1 : 0;
            } else {
                return valueA > valueB ? -1 : valueA < valueB ? 1 : 0;
            }
        });

        return result;
    }

    // Helper method to filter quotes
    filterQuotes<T extends { text: string; author?: string }>(items: T[]): T[] {
        const filters = this.currentFilters;
        let result = [...items];

        // Search filter
        if (filters.searchTerm) {
            const searchLower = filters.searchTerm.toLowerCase();
            result = result.filter(item =>
                item.text.toLowerCase().includes(searchLower) ||
                (item.author && item.author.toLowerCase().includes(searchLower))
            );
        }

        return result;
    }

    // Helper method to filter collections
    filterCollections<T extends { name: string; description?: string }>(items: T[]): T[] {
        const filters = this.currentFilters;
        let result = [...items];

        // Search filter
        if (filters.searchTerm) {
            const searchLower = filters.searchTerm.toLowerCase();
            result = result.filter(item =>
                item.name.toLowerCase().includes(searchLower) ||
                (item.description && item.description.toLowerCase().includes(searchLower))
            );
        }

        return result;
    }
}
