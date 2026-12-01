import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export interface Alert {
    _id: string;
    serverId: string | null;
    serverName: string;
    type: string;
    level: 'info' | 'warning' | 'critical';
    title: string;
    message: string;
    read: boolean;
    timestamp: string;
}

export interface MonitorSettings {
    cpuThreshold: number;
    memoryThreshold: number;
    diskThreshold: number;
    containerAlerts: boolean;
}

@Injectable({
    providedIn: 'root'
})
export class AlertsService {

    constructor(private http: HttpClient) {}

    getAlerts(limit = 50): Observable<{ items: Alert[]; unread: number }> {
        return this.http.get<{ items: Alert[]; unread: number }>('/api/alerts', { params: { limit } });
    }

    markAllRead(): Observable<unknown> {
        return this.http.post('/api/alerts/read-all', {});
    }

    clear(): Observable<unknown> {
        return this.http.delete('/api/alerts');
    }

    getSettings(): Observable<MonitorSettings> {
        return this.http.get<MonitorSettings>('/api/settings');
    }

    saveSettings(settings: Partial<MonitorSettings>): Observable<MonitorSettings> {
        return this.http.put<MonitorSettings>('/api/settings', settings);
    }
}
