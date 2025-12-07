import { Component, OnInit, OnDestroy } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CollectionsService, Collection } from '../../services/collections.service';
import { DialogService } from '../../services/dialog.service';
import { FilterService } from '../../services/filter.service';
import { ToastrService } from 'ngx-toastr';
import { CollectionDialogComponent } from './collection-dialog/collection-dialog.component';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';

@Component({
    selector: 'app-collections',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './collections.component.html',
    styleUrls: ['./collections.component.css']
})
export class CollectionsComponent implements OnInit, OnDestroy {
    collections: Collection[] = [];
    filteredCollections: Collection[] = [];
    isLoading = false;
    private filterSubscription?: Subscription;

    constructor(
        private collectionsService: CollectionsService,
        private dialogService: DialogService,
        private filterService: FilterService,
        private toastr: ToastrService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.loadCollections();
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

    loadCollections(): void {
        this.isLoading = true;
        this.collectionsService.getCollections().subscribe({
            next: (collections) => {
                this.collections = collections;
                this.applyFilters();
                this.isLoading = false;
            },
            error: (error) => {
                console.error('Error loading collections:', error);
                this.toastr.error('Failed to load collections. Please try again.', 'Error');
                this.isLoading = false;
            }
        });
    }

    applyFilters(): void {
        this.filteredCollections = this.filterService.filterCollections(this.collections);
    }

    openCreateDialog(): void {
        const dialogRef = this.dialogService.open(CollectionDialogComponent, {
            mode: 'create'
        });

        dialogRef.subscribe((result) => {
            if (result) {
                this.loadCollections();
            }
        });
    }

    openEditDialog(collection: Collection): void {
        const dialogRef = this.dialogService.open(CollectionDialogComponent, {
            mode: 'edit',
            collection: collection
        });

        dialogRef.subscribe((result) => {
            if (result) {
                this.loadCollections();
            }
        });
    }

    deleteCollection(collection: Collection): void {
        if (confirm(`Are you sure you want to delete "${collection.name}"?`)) {
            this.collectionsService.deleteCollection(collection.id).subscribe({
                next: () => {
                    this.toastr.success('Collection deleted successfully!', 'Success');
                    this.loadCollections();
                },
                error: (error) => {
                    console.error('Error deleting collection:', error);
                    this.toastr.error('Failed to delete collection. Please try again.', 'Error');
                }
            });
        }
    }

    viewCollection(collection: Collection): void {
        this.router.navigate(['/collections', collection.id]);
    }
}
