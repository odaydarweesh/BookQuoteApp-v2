import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { UserService, UserProfile } from '../../services/user.service';
import { ThemeService } from '../../services/theme.service';
import { AuthService } from '../../services/auth.service';
import { ToastrService } from 'ngx-toastr';
import { Router } from '@angular/router';

@Component({
    selector: 'app-settings',
    standalone: true,
    imports: [CommonModule, ReactiveFormsModule],
    templateUrl: './settings.component.html',
    styleUrls: ['./settings.component.css']
})
export class SettingsComponent implements OnInit {
    profile: UserProfile | null = null;
    passwordForm: FormGroup;
    isLoading = false;
    isChangingPassword = false;
    isDarkMode = false;

    constructor(
        private fb: FormBuilder,
        private userService: UserService,
        public themeService: ThemeService,
        private authService: AuthService,
        private toastr: ToastrService,
        private router: Router
    ) {
        this.passwordForm = this.fb.group({
            oldPassword: ['', [Validators.required]],
            newPassword: ['', [Validators.required, Validators.minLength(6)]],
            confirmPassword: ['', [Validators.required]]
        }, { validators: this.passwordMatchValidator });

        this.isDarkMode = this.themeService.isDarkMode();
    }

    ngOnInit(): void {
        this.loadProfile();
    }

    passwordMatchValidator(g: FormGroup) {
        const newPassword = g.get('newPassword')?.value;
        const confirmPassword = g.get('confirmPassword')?.value;
        return newPassword === confirmPassword ? null : { mismatch: true };
    }

    loadProfile(): void {
        this.isLoading = true;

        // Try to get user from token first (fallback)
        const currentUser = this.authService.getCurrentUser();

        this.userService.getProfile().subscribe({
            next: (profile) => {
                this.profile = profile;
                this.isLoading = false;
            },
            error: (error) => {
                console.error('Error loading profile from API:', error);

                // Fallback: Use data from JWT token
                if (currentUser) {
                    this.profile = {
                        id: parseInt(currentUser.userId) || 0,
                        username: currentUser.username || 'User',
                        email: currentUser.email || '',
                        createdAt: new Date(),
                        booksCount: 0,
                        quotesCount: 0
                    };
                    this.toastr.warning('Using cached profile data. Some features may be limited.', 'Note');
                } else {
                    this.toastr.error('Failed to load profile', 'Error');
                }
                this.isLoading = false;
            }
        });
    }

    onChangePassword(): void {
        if (this.passwordForm.invalid) {
            Object.keys(this.passwordForm.controls).forEach(key => {
                this.passwordForm.get(key)?.markAsTouched();
            });
            return;
        }

        this.isChangingPassword = true;
        this.userService.changePassword(this.passwordForm.value).subscribe({
            next: () => {
                this.toastr.success('Password changed successfully!', 'Success');
                this.passwordForm.reset();
                this.isChangingPassword = false;
            },
            error: (error) => {
                console.error('Error changing password:', error);
                const message = error.error?.message || 'Failed to change password';
                this.toastr.error(message, 'Error');
                this.isChangingPassword = false;
            }
        });
    }

    toggleTheme(): void {
        this.themeService.toggleTheme();
        this.isDarkMode = this.themeService.isDarkMode();
        this.toastr.success(`Switched to ${this.isDarkMode ? 'Dark' : 'Light'} mode`, 'Theme Changed');
    }

    exportData(): void {
        this.userService.exportData().subscribe({
            next: (data) => {
                const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
                const url = window.URL.createObjectURL(blob);
                const link = document.createElement('a');
                link.href = url;
                link.download = `bookquote-data-${new Date().toISOString().split('T')[0]}.json`;
                link.click();
                window.URL.revokeObjectURL(url);
                this.toastr.success('Data exported successfully!', 'Success');
            },
            error: (error) => {
                console.error('Error exporting data:', error);
                this.toastr.error('Failed to export data', 'Error');
            }
        });
    }

    deleteAccount(): void {
        const confirmed = confirm(
            'Are you sure you want to delete your account? This action cannot be undone and all your data will be permanently deleted.'
        );

        if (!confirmed) return;

        const doubleConfirm = confirm(
            'This is your last chance! Are you absolutely sure you want to delete your account and all your data?'
        );

        if (!doubleConfirm) return;

        this.userService.deleteAccount().subscribe({
            next: () => {
                this.toastr.success('Account deleted successfully', 'Goodbye!');
                this.authService.logout();
                this.router.navigate(['/login']);
            },
            error: (error) => {
                console.error('Error deleting account:', error);
                this.toastr.error('Failed to delete account', 'Error');
            }
        });
    }

    hasError(fieldName: string): boolean {
        const control = this.passwordForm.get(fieldName);
        return !!(control && control.invalid && control.touched);
    }

    getErrorMessage(fieldName: string): string {
        const control = this.passwordForm.get(fieldName);
        if (!control || !control.errors || !control.touched) {
            return '';
        }

        if (control.errors['required']) {
            return `${this.getFieldLabel(fieldName)} is required`;
        }
        if (control.errors['minlength']) {
            return `${this.getFieldLabel(fieldName)} must be at least ${control.errors['minlength'].requiredLength} characters`;
        }
        if (this.passwordForm.errors?.['mismatch'] && fieldName === 'confirmPassword') {
            return 'Passwords do not match';
        }
        return '';
    }

    getFieldLabel(fieldName: string): string {
        const labels: { [key: string]: string } = {
            oldPassword: 'Current password',
            newPassword: 'New password',
            confirmPassword: 'Confirm password'
        };
        return labels[fieldName] || fieldName;
    }
}
