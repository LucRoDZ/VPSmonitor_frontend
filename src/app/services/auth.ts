import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface LoginRequest {
    email: string;
    password: string;
}

export interface RegisterRequest {
    username: string;
    email: string;
    password: string;
}

export interface AuthResponse {
    message: string;
    token: string;
}

export interface UserProfile {
    _id: string;
    username: string;
    email: string;
    createdAt: string;
}

export interface ProfileUpdate {
    username?: string;
    email?: string;
    currentPassword?: string;
    newPassword?: string;
}

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    private apiUrl = '/api/auth';

    constructor(private http: HttpClient) {}

    status(): Observable<{ registrationOpen: boolean }> {
        return this.http.get<{ registrationOpen: boolean }>(`${this.apiUrl}/status`);
    }

    register(data: RegisterRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/register`, data);
    }

    login(data: LoginRequest): Observable<AuthResponse> {
        return this.http.post<AuthResponse>(`${this.apiUrl}/login`, data);
    }

    me(): Observable<UserProfile> {
        return this.http.get<UserProfile>(`${this.apiUrl}/me`);
    }

    updateMe(data: ProfileUpdate): Observable<AuthResponse> {
        return this.http.put<AuthResponse>(`${this.apiUrl}/me`, data);
    }

    saveToken(token: string): void {
        localStorage.setItem('token', token);
    }

    getToken(): string | null {
        return localStorage.getItem('token');
    }

    logout(): void {
        localStorage.removeItem('token');
    }

    isLoggedIn(): boolean {
        return this.getToken() !== null;
    }
}
