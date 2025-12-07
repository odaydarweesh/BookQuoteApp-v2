import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CollectionsService, Collection } from '../../../services/collections.service';
import { ToastrService } from 'ngx-toastr';

export interface AddToCollectionData {
    itemType: 'book' | 'quote';
    itemId: number;
    itemTitle: string;
}

@Component({
    selector: 'app-add-to-collection-dialog',
    standalone: true,
    imports: [CommonModule],
    templateUrl: './add-to-collection-dialog.component.html', // Template file verified existing
    styleUrls: ['./add-to-collection-dialog.component.scss']
})
export class AddToCollectionDialogComponent implements OnInit {
    collections: Collection[] = [];
    isLoading = false;
    isAdding = false;
    dialogData: AddToCollectionData;

    constructor(
        private collectionsService: CollectionsService,
        private toastr: ToastrService,
        @Inject('dialogData') data: AddToCollectionData,
        @Inject('dialogRef') private dialogRef: any
    ) {
        this.dialogData = data;
    }

    ngOnInit(): void {
        this.loadCollections();
    }

    loadCollections(): void {
        this.isLoading = true;
        this.collectionsService.getCollections().subscribe({
            next: (collections) => {
                this.collections = collections;
                this.isLoading = false;
            },
            error: (error) => {
                console.error('Error loading collections:', error);
                this.toastr.error('Failed to load collections.', 'Error');
                this.isLoading = false;
            }
        });
    }

    addToCollection(collection: Collection): void {
        this.isAdding = true;

        if (this.dialogData.itemType === 'book') {
            this.collectionsService.addBookToCollection(collection.id, this.dialogData.itemId).subscribe({
                next: () => {
                    this.toastr.success(`"${this.dialogData.itemTitle}" added to "${collection.name}"!`, 'Success');
                    this.dialogRef.close(true);
                },
                error: (error) => {
                    console.error('Error adding to collection:', error);
                    if (error.status === 400) {
                        this.toastr.warning('This item is already in the collection.', 'Already Added');
                    } else {
                        this.toastr.error('Failed to add to collection.', 'Error');
                    }
                    this.isAdding = false;
                }
            });
        } else {
            this.collectionsService.addQuoteToCollection(collection.id, this.dialogData.itemId).subscribe({
                next: () => {
                    this.toastr.success(`Quote added to "${collection.name}"!`, 'Success');
                    this.dialogRef.close(true);
                },
                error: (error) => {
                    console.error('Error adding to collection:', error);
                    if (error.status === 400) {
                        this.toastr.warning('This item is already in the collection.', 'Already Added');
                    } else {
                        this.toastr.error('Failed to add to collection.', 'Error');
                    }
                    this.isAdding = false;
                }
            });
        }
    }

    onCancel(): void {
        this.dialogRef.close(false);
    }
}
