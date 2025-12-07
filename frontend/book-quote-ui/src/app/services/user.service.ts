import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments';

export interface UserProfile {
    id: number;
    username: string;
    email: string;
    createdAt: Date;
    booksCount: number;
    quotesCount: number;
}

export interface ChangePassword {
    oldPassword: string;
    newPassword: string;
    confirmPassword: string;
}

export interface UserDataExport {
    profile: UserProfile;
    books: any[];
    quotes: any[];
    exportedAt: Date;
}

@Injectable({
    providedIn: 'root'
})
export class UserService {
    private apiUrl = `${environment.apiUrl}/Users`;

    constructor(private http: HttpClient) { }

    getProfile(): Observable<UserProfile> {
        return this.http.get<UserProfile>(`${this.apiUrl}/profile`);
    }

    changePassword(data: ChangePassword): Observable<any> {
        return this.http.post(`${this.apiUrl}/change-password`, data);
    }

    exportData(): Observable<UserDataExport> {
        return this.http.get<UserDataExport>(`${this.apiUrl}/export`);
    }

    deleteAccount(): Observable<any> {
        return this.http.delete(`${this.apiUrl}/account`);
    }
}
