import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

export type DockerAction = 'start' | 'stop' | 'restart';

export interface Container {
    id: string;
    name: string;
    service: string | null;
    image: string;
    state: string;
    status: string;
    created: number;
    ports: string[];
}

export interface Project {
    name: string;
    standalone: boolean;
    workingDir: string | null;
    protected: boolean;
    containers: Container[];
    running: number;
    total: number;
    status: 'running' | 'partial' | 'stopped';
}

export interface ContainerStats {
    cpu: number;
    memUsed: number;
    memLimit: number;
}

@Injectable({
    providedIn: 'root'
})
export class DockerService {

    private apiUrl = '/api/docker';

    constructor(private http: HttpClient) {}

    getProjects(): Observable<Project[]> {
        return this.http.get<Project[]>(`${this.apiUrl}/projects`);
    }

    getStats(): Observable<{ [containerId: string]: ContainerStats }> {
        return this.http.get<{ [containerId: string]: ContainerStats }>(`${this.apiUrl}/projects/stats`);
    }

    projectAction(project: string, action: DockerAction): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(
            `${this.apiUrl}/projects/${encodeURIComponent(project)}/${action}`, {});
    }

    containerAction(id: string, action: DockerAction): Observable<{ message: string }> {
        return this.http.post<{ message: string }>(`${this.apiUrl}/containers/${id}/${action}`, {});
    }

    getLogs(id: string, tail = 200): Observable<{ name: string; logs: string }> {
        return this.http.get<{ name: string; logs: string }>(
            `${this.apiUrl}/containers/${id}/logs`, { params: { tail } });
    }
}
