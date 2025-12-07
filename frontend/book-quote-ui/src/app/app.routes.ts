import { Routes } from '@angular/router';
import { LoginComponent } from './components/login/login.component';
import { RegisterComponent } from './components/register/register.component';
import { BooksComponent } from './components/books/books.component';
import { QuotesComponent } from './components/quotes/quotes.component';
import { CollectionsComponent } from './components/collections/collections.component';
import { CollectionDetailComponent } from './components/collections/collection-detail/collection-detail.component';
import { SettingsComponent } from './components/settings/settings.component';
import { StatisticsComponent } from './components/statistics/statistics.component';
import { MainLayoutComponent } from './components/shared/main-layout/main-layout.component';
import { authGuard } from './guards/auth.guard';

export const routes: Routes = [
    { path: '', redirectTo: '/login', pathMatch: 'full' },
    { path: 'login', component: LoginComponent },
    { path: 'register', component: RegisterComponent },
    {
        path: '',
        component: MainLayoutComponent,
        canActivate: [authGuard],
        children: [
            { path: 'books', component: BooksComponent },
            { path: 'quotes', component: QuotesComponent },
            { path: 'collections', component: CollectionsComponent },
            { path: 'collections/:id', component: CollectionDetailComponent },
            { path: 'settings', component: SettingsComponent },
            { path: 'statistics', component: StatisticsComponent }
        ]
    },
    { path: '**', redirectTo: '/login' }
];

