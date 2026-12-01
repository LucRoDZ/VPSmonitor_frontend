import { Component, OnInit, OnDestroy, signal, computed } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { RouterLink } from '@angular/router';

import { ServerService, Server } from '../../services/server';
import { MetricsService, Metrics } from '../../services/metrics';
import { DockerService, Project } from '../../services/docker';
import { AlertsService, Alert } from '../../services/alerts';
import { formatBytes, refreshMs, timeAgo } from '../../services/format';

@Component({
    selector: 'app-dashboard',
    imports: [DecimalPipe, RouterLink],
    templateUrl: './dashboard.html',
    styleUrl: './dashboard.css'
})
export class Dashboard implements OnInit, OnDestroy {

    servers = signal<Server[]>([]);
    metrics = signal<{ [serverId: string]: Metrics }>({});
    projects = signal<Project[]>([]);
    alerts = signal<Alert[]>([]);
    unread = signal(0);
    loaded = signal(false);
    error = signal('');

    onlineServers = computed(() => this.servers().filter(s => s.status === 'online').length);
    runningProjects = computed(() => this.projects().filter(p => p.status !== 'stopped').length);
    containers = computed(() => this.projects().reduce((n, p) => n + p.total, 0));
    runningContainers = computed(() => this.projects().reduce((n, p) => n + p.running, 0));
    problemProjects = computed(() => this.projects().filter(p => p.status !== 'running'));

    formatBytes = formatBytes;
    timeAgo = timeAgo;

    private refreshInterval: any;

    constructor(
        private serverService: ServerService,
        private metricsService: MetricsService,
        private dockerService: DockerService,
        private alertsService: AlertsService
    ) {}

    ngOnInit(): void {
        this.load();
        this.refreshInterval = setInterval(() => this.load(), refreshMs());
    }

    ngOnDestroy(): void {
        clearInterval(this.refreshInterval);
    }

    load(): void {
        this.serverService.getServers().subscribe({
            next: servers => {
                this.servers.set(servers);
                this.loaded.set(true);
                this.error.set('');
            },
            error: () => this.error.set('Cannot reach the API.')
        });
        this.metricsService.getLatest().subscribe({ next: m => this.metrics.set(m), error: () => {} });
        this.dockerService.getProjects().subscribe({ next: p => this.projects.set(p), error: () => {} });
        this.alertsService.getAlerts(5).subscribe({
            next: r => {
                this.alerts.set(r.items);
                this.unread.set(r.unread);
            },
            error: () => {}
        });
    }

    level(v: number | undefined): string {
        if (v === undefined) return '';
        return v >= 90 ? 'crit' : v >= 75 ? 'warn' : '';
    }
}
