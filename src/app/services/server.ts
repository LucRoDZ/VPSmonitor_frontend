import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Server {
    _id: string;
    name: string;
    hostname: string;
    ip: string;
    isLocal: boolean;
    status: 'online' | 'offline';
    lastSeen: string | null;
    createdAt: string;
}

export interface AddServerResponse {
    server: Server;
    agentToken: string;
    installCommand: string;
}

@Injectable({
    providedIn: 'root'
})
export class ServerService {

    private apiUrl = '/api/servers';

    constructor(private http: HttpClient) {}

    getServers(): Observable<Server[]> {
        return this.http.get<Server[]>(this.apiUrl);
    }

    getServer(id: string): Observable<Server> {
        return this.http.get<Server>(`${this.apiUrl}/${id}`);
    }

    addServer(server: { name: string; hostname: string; ip: string }): Observable<AddServerResponse> {
        return this.http.post<AddServerResponse>(this.apiUrl, server);
    }

    regenerateToken(id: string): Observable<{ agentToken: string; installCommand: string }> {
        return this.http.post<{ agentToken: string; installCommand: string }>(`${this.apiUrl}/${id}/token`, {});
    }

    deleteServer(id: string): Observable<{ message: string }> {
        return this.http.delete<{ message: string }>(`${this.apiUrl}/${id}`);
    }
}
