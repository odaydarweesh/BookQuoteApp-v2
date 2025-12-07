import { Component, Inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { QuotesService } from '../../../services/quotes.service';
import { ToastrService } from 'ngx-toastr';

export interface QuoteDialogData {
    quote?: any;
    mode: 'create' | 'edit';
}

@Component({
    selector: 'app-quote-dialog',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './quote-dialog.component.html',
    styleUrls: ['./quote-dialog.component.scss']
})
export class QuoteDialogComponent implements OnInit {
    quoteForm: FormGroup;
    isSubmitting = false;
    dialogData: QuoteDialogData;

    constructor(
        private fb: FormBuilder,
        private quotesService: QuotesService,
        private toastr: ToastrService,
        @Inject('dialogData') data: QuoteDialogData,
        @Inject('dialogRef') private dialogRef: any
    ) {
        this.dialogData = data;
        this.quoteForm = this.createForm();
    }

    ngOnInit(): void {
        if (this.dialogData.mode === 'edit' && this.dialogData.quote) {
            this.populateForm(this.dialogData.quote);
        }
    }

    createForm(): FormGroup {
        return this.fb.group({
            text: ['', [Validators.required, Validators.minLength(10), Validators.maxLength(1000)]],
            author: ['', [Validators.required, Validators.minLength(2), Validators.maxLength(100)]]
        });
    }

    populateForm(quote: any): void {
        this.quoteForm.patchValue({
            text: quote.text,
            author: quote.author
        });
    }

    getErrorMessage(fieldName: string): string {
        const control = this.quoteForm.get(fieldName);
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
            text: 'Quote text',
            author: 'Author'
        };
        return labels[fieldName] || fieldName;
    }

    hasError(fieldName: string): boolean {
        const control = this.quoteForm.get(fieldName);
        return !!(control && control.invalid && control.touched);
    }

    onSubmit(): void {
        if (this.quoteForm.invalid) {
            Object.keys(this.quoteForm.controls).forEach(key => {
                this.quoteForm.get(key)?.markAsTouched();
            });
            this.toastr.error('Please fill in all required fields correctly', 'Validation Error');
            return;
        }

        this.isSubmitting = true;
        const formData = this.quoteForm.value;

        if (this.dialogData.mode === 'edit' && this.dialogData.quote) {
            this.quotesService.updateQuote(this.dialogData.quote.id, formData).subscribe({
                next: () => {
                    this.toastr.success('Quote updated successfully!', 'Success');
                    this.dialogRef.close(true);
                },
                error: (error) => {
                    console.error('Error updating quote:', error);
                    this.toastr.error('Failed to update quote. Please try again.', 'Error');
                    this.isSubmitting = false;
                }
            });
        } else {
            this.quotesService.createQuote(formData).subscribe({
                next: () => {
                    this.toastr.success('Quote created successfully!', 'Success');
                    this.dialogRef.close(true);
                },
                error: (error) => {
                    console.error('Error creating quote:', error);
                    this.toastr.error('Failed to create quote. Please try again.', 'Error');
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
        return this.isEditMode ? 'Edit Quote' : 'Add New Quote';
    }
}
