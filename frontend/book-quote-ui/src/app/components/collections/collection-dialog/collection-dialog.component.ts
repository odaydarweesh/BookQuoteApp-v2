import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { CollectionsService } from '../../../services/collections.service';
import { ToastrService } from 'ngx-toastr';

export interface CollectionDialogData {
    collection?: any;
    mode: 'create' | 'edit';
}

@Component({
    selector: 'app-collection-dialog',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './collection-dialog.component.html',
    styleUrls: ['./collection-dialog.component.scss']
})
export class CollectionDialogComponent implements OnInit {
    collectionForm: FormGroup;
    isSubmitting = false;
    dialogData: CollectionDialogData;

    constructor(
        private fb: FormBuilder,
        private collectionsService: CollectionsService,
        private toastr: ToastrService,
        @Inject('dialogData') data: CollectionDialogData,
        @Inject('dialogRef') private dialogRef: any
    ) {
        this.dialogData = data;
        this.collectionForm = this.createForm();
    }

    ngOnInit(): void {
        if (this.dialogData.mode === 'edit' && this.dialogData.collection) {
            this.populateForm(this.dialogData.collection);
        }
    }

    createForm(): FormGroup {
        return this.fb.group({
            name: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
            description: ['', [Validators.maxLength(500)]]
        });
    }

    populateForm(collection: any): void {
        this.collectionForm.patchValue({
            name: collection.name,
            description: collection.description || ''
        });
    }

    getErrorMessage(fieldName: string): string {
        const control = this.collectionForm.get(fieldName);
        if (!control || !control.errors || !control.touched) {
            return '';
        }

        if (control.errors['required']) {
            return `${this.getFieldLabel(fieldName)} is required`;
        }
        if (control.errors['minlength']) {
            return `${this.getFieldLabel(fieldName)} must be at least ${control.errors['minlength'].requiredLength} characters`;
        }
        if (control.errors['maxlength']) {
            return `${this.getFieldLabel(fieldName)} must not exceed ${control.errors['maxlength'].requiredLength} characters`;
        }
        return '';
    }

    getFieldLabel(fieldName: string): string {
        const labels: { [key: string]: string } = {
            name: 'Collection name',
            description: 'Description'
        };
        return labels[fieldName] || fieldName;
    }

    hasError(fieldName: string): boolean {
        const control = this.collectionForm.get(fieldName);
        return !!(control && control.invalid && control.touched);
    }

    onSubmit(): void {
        if (this.collectionForm.invalid) {
            Object.keys(this.collectionForm.controls).forEach(key => {
                this.collectionForm.get(key)?.markAsTouched();
            });
            this.toastr.error('Please fill in all required fields correctly', 'Validation Error');
            return;
        }

        this.isSubmitting = true;
        const formData = this.collectionForm.value;

        if (this.dialogData.mode === 'edit' && this.dialogData.collection) {
            this.collectionsService.updateCollection(this.dialogData.collection.id, formData).subscribe({
                next: () => {
                    this.toastr.success('Collection updated successfully!', 'Success');
                    this.dialogRef.close(true);
                },
                error: (error) => {
                    console.error('Error updating collection:', error);
                    this.toastr.error('Failed to update collection. Please try again.', 'Error');
                    this.isSubmitting = false;
                }
            });
        } else {
            this.collectionsService.createCollection(formData).subscribe({
                next: () => {
                    this.toastr.success('Collection created successfully!', 'Success');
                    this.dialogRef.close(true);
                },
                error: (error) => {
                    console.error('Error creating collection:', error);
                    this.toastr.error('Failed to create collection. Please try again.', 'Error');
                    this.isSubmitting = false;
                }
            });
        }
    }

    onCancel(): void {
        this.dialogRef.close(false);
    }

    get isEditMode(): boolean {
        return this.dialogData.mode === 'edit';
    }

    get dialogTitle(): string {
        return this.isEditMode ? 'Edit Collection' : 'Create New Collection';
    }
}
