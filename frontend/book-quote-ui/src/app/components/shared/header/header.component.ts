import { Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, Router } from '@angular/router';
import { AuthService } from '../../../services/auth.service';
import { ThemeService } from '../../../services/theme.service';

@Component({
    selector: 'app-header',
    standalone: true,
    imports: [CommonModule, RouterLink, RouterLinkActive],
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss']
})
export class HeaderComponent implements OnInit {
    isLoggedIn: boolean = false;
    username: string = '';

    constructor(
        private authService: AuthService,
        public themeService: ThemeService,
        private router: Router
    ) { }

    ngOnInit(): void {
        this.checkAuthStatus();
    }

    checkAuthStatus(): void {
        this.isLoggedIn = this.authService.isAuthenticated();
        if (this.isLoggedIn) {
            const user = this.authService.getCurrentUser();
            this.username = user?.username || 'User';
        }
    }

    logout(): void {
        this.authService.logout();
        this.router.navigate(['/login']);
    }

    toggleTheme(): void {
        this.themeService.toggleTheme();
    }

    getThemeIcon(): string {
        return this.themeService.isDarkMode() ? '☀️' : '🌙';
    }

    getThemeTooltip(): string {
        return this.themeService.isDarkMode() ? 'Switch to Light Mode' : 'Switch to Dark Mode';
    }
}
