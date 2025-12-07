import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';
import { environment } from '../../environments';

export interface Collection {
    id: number;
    name: string;
    description?: string;
    userId: number;
    createdAt: Date;
    updatedAt: Date;
    booksCount: number;
    quotesCount: number;
}

export interface CollectionItems {
    id: number;
    name: string;
    description?: string;
    books: any[];
    quotes: any[];
}

export interface CreateCollection {
    name: string;
    description?: string;
}

@Injectable({
    providedIn: 'root'
})
export class CollectionsService {
    private apiUrl = `${environment.apiUrl}/Collections`;

    constructor(private http: HttpClient) { }

    getCollections(): Observable<Collection[]> {
        return this.http.get<Collection[]>(this.apiUrl);
    }

    getCollection(id: number): Observable<Collection> {
        return this.http.get<Collection>(`${this.apiUrl}/${id}`);
    }

    getCollectionItems(id: number): Observable<CollectionItems> {
        return this.http.get<CollectionItems>(`${this.apiUrl}/${id}/items`);
    }

    createCollection(collection: CreateCollection): Observable<Collection> {
        return this.http.post<Collection>(this.apiUrl, collection);
    }

    updateCollection(id: number, collection: CreateCollection): Observable<void> {
        return this.http.put<void>(`${this.apiUrl}/${id}`, collection);
    }

    deleteCollection(id: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${id}`);
    }

    addBookToCollection(collectionId: number, bookId: number): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${collectionId}/books/${bookId}`, {});
    }

    removeBookFromCollection(collectionId: number, bookId: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${collectionId}/books/${bookId}`);
    }

    addQuoteToCollection(collectionId: number, quoteId: number): Observable<void> {
        return this.http.post<void>(`${this.apiUrl}/${collectionId}/quotes/${quoteId}`, {});
    }

    removeQuoteFromCollection(collectionId: number, quoteId: number): Observable<void> {
        return this.http.delete<void>(`${this.apiUrl}/${collectionId}/quotes/${quoteId}`);
    }
}
