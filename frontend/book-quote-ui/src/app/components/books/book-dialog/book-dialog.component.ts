import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { BooksService } from '../../../services/books.service';
import { ToastrService } from 'ngx-toastr';

export interface BookDialogData {
    book?: any;
    mode: 'create' | 'edit';
}

@Component({
    selector: 'app-book-dialog',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './book-dialog.component.html',
    styleUrls: ['./book-dialog.component.scss']
})
export class BookDialogComponent implements OnInit {
    bookForm: FormGroup;
    isSubmitting = false;
    dialogData: BookDialogData;

    constructor(
        private fb: FormBuilder,
        private booksService: BooksService,
        private toastr: ToastrService,
        @Inject('dialogData') data: BookDialogData,
        @Inject('dialogRef') private dialogRef: any
    ) {
        this.dialogData = data;
        this.bookForm = this.createForm();
    }

    ngOnInit(): void {
        if (this.dialogData.mode === 'edit' && this.dialogData.book) {
            this.populateForm(this.dialogData.book);
        }
    }

    createForm(): FormGroup {
        return this.fb.group({
            title: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(200)]],
            author: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]],
            publishedDate: ['', [Validators.required]]
        });
    }

    populateForm(book: any): void {
        this.bookForm.patchValue({
            title: book.title,
            author: book.author,
            publishedDate: book.publishedDate.split('T')[0]
        });
    }

    getErrorMessage(fieldName: string): string {
        const control = this.bookForm.get(fieldName);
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
            title: 'Title',
            author: 'Author',
            publishedDate: 'Published Date'
        };
        return labels[fieldName] || fieldName;
    }

    hasError(fieldName: string): boolean {
        const control = this.bookForm.get(fieldName);
        return !!(control && control.invalid && control.touched);
    }

    onSubmit(): void {
        if (this.bookForm.invalid) {
            Object.keys(this.bookForm.controls).forEach(key => {
                this.bookForm.get(key)?.markAsTouched();
            });
            this.toastr.error('Please fill in all required fields correctly', 'Validation Error');
            return;
        }

        this.isSubmitting = true;
        const formData = this.bookForm.value;

        if (this.dialogData.mode === 'edit' && this.dialogData.book) {
            this.booksService.updateBook(this.dialogData.book.id, formData).subscribe({
                next: () => {
                    this.toastr.success('Book updated successfully!', 'Success');
                    this.dialogRef.close(true);
                },
                error: (error) => {
                    console.error('Error updating book:', error);
                    this.toastr.error('Failed to update book. Please try again.', 'Error');
                    this.isSubmitting = false;
                }
            });
        } else {
            this.booksService.createBook(formData).subscribe({
                next: () => {
                    this.toastr.success('Book created successfully!', 'Success');
                    this.dialogRef.close(true);
                },
                error: (error) => {
                    console.error('Error creating book:', error);
                    this.toastr.error('Failed to create book. Please try again.', 'Error');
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
        return this.isEditMode ? 'Edit Book' : 'Add New Book';
    }
}
