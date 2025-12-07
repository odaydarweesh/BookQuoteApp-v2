import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments';

export interface AuthorCount {
    author: string;
    count: number;
}

export interface RecentActivity {
    booksLastWeek: number;
    quotesLastWeek: number;
    booksLastMonth: number;
    quotesLastMonth: number;
}

export interface MonthlyCount {
    year: number;
    month: number;
    count: number;
}

export interface Statistics {
    totalBooks: number;
    totalQuotes: number;
    totalCollections: number;
    topAuthors: AuthorCount[];
    recentActivity: RecentActivity;
    booksPerMonth: MonthlyCount[];
    quotesPerMonth: MonthlyCount[];
}

@Injectable({
    providedIn: 'root'
})
export class StatisticsService {
    private apiUrl = `${environment.apiUrl}/Statistics`;

    constructor(private http: HttpClient) { }

    getStatistics(): Observable<Statistics> {
        return this.http.get<Statistics>(this.apiUrl);
    }
}
