import { Component, OnDestroy, OnInit, computed, signal } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { Server, ServerService } from '../../services/server';
import { Metrics, MetricsService } from '../../services/metrics';
import { Networks, NetworksService } from '../../services/networks';
import { ChartSeries, LineChart } from '../../components/line-chart/line-chart';
import { errorMessage, formatBytes, refreshMs, timeAgo } from '../../services/format';

@Component({
    selector: 'app-server-detail',
    imports: [DecimalPipe, RouterLink, LineChart],
    templateUrl: './server-detail.html',
    styleUrl: './server-detail.css'
})
export class ServerDetail implements OnInit, OnDestroy {

    readonly ranges = [
        { label: '1 h', minutes: 60 },
        { label: '6 h', minutes: 360 },
        { label: '24 h', minutes: 1440 },
        { label: '7 d', minutes: 10080 }
    ];

    id = '';
    server = signal<Server | null>(null);
    metrics = signal<Metrics[]>([]);
    network = signal<Networks[]>([]);
    minutes = signal(60);
    error = signal('');
    installCommand = signal('');

    latest = computed(() => this.metrics().at(-1) ?? null);
    times = computed(() => this.metrics().map(m => m.timestamp));

    pct = (v: number) => `${v.toFixed(0)}%`;
    loadFmt = (v: number) => v.toFixed(2);
    rate = (v: number) => `${formatBytes(v, 0)}/s`;
    formatBytes = formatBytes;
    timeAgo = timeAgo;

    cpuSeries = computed<ChartSeries[]>(() => [
        { label: 'CPU', color: '#2563eb', values: this.metrics().map(m => m.cpu?.usage ?? null) }
    ]);

    memDiskSeries = computed<ChartSeries[]>(() => [
        { label: 'Memory', color: '#7c3aed', values: this.metrics().map(m => m.memory?.usage ?? null) },
        { label: 'Disk', color: '#ea580c', values: this.metrics().map(m => m.disk?.usage ?? null) }
    ]);

    loadSeries = computed<ChartSeries[]>(() => [
        { label: '1 min', color: '#0891b2', values: this.metrics().map(m => m.load?.one ?? null) },
        { label: '5 min', color: '#16a34a', values: this.metrics().map(m => m.load?.five ?? null) },
        { label: '15 min', color: '#9ca3af', values: this.metrics().map(m => m.load?.fifteen ?? null) }
    ]);

    // Sum all interfaces per timestamp.
    private netByTime = computed(() => {
        const map = new Map<string, { rx: number; tx: number }>();
        for (const n of this.network()) {
            const cur = map.get(n.timestamp) ?? { rx: 0, tx: 0 };
            cur.rx += n.recBytesPerSec || 0;
            cur.tx += n.sendBytesPerSec || 0;
            map.set(n.timestamp, cur);
        }
        return [...map.entries()].sort((a, b) => a[0].localeCompare(b[0]));
    });

    netTimes = computed(() => this.netByTime().map(([t]) => t));

    netSeries = computed<ChartSeries[]>(() => [
        { label: 'Download', color: '#16a34a', values: this.netByTime().map(([, v]) => v.rx) },
        { label: 'Upload', color: '#dc2626', values: this.netByTime().map(([, v]) => v.tx) }
    ]);

    private timer: any;

    constructor(
        private route: ActivatedRoute,
        private router: Router,
        private servers: ServerService,
        private metricsService: MetricsService,
        private networks: NetworksService
    ) {}

    ngOnInit(): void {
        this.id = this.route.snapshot.paramMap.get('id') || '';
        this.load();
        this.timer = setInterval(() => this.load(), Math.max(refreshMs(), 15000));
    }

    ngOnDestroy(): void {
        clearInterval(this.timer);
    }

    setRange(minutes: number): void {
        this.minutes.set(minutes);
        this.load();
    }

    load(): void {
        this.servers.getServer(this.id).subscribe({
            next: s => this.server.set(s),
            error: err => this.error.set(errorMessage(err, 'Server not found'))
        });
        this.metricsService.getMetrics(this.id, this.minutes()).subscribe({ next: m => this.metrics.set(m), error: () => {} });
        this.networks.getNetworks(this.id, this.minutes()).subscribe({ next: n => this.network.set(n), error: () => {} });
    }

    regenerate(): void {
        if (!confirm('Generate a new agent token? The current agent will stop reporting until reinstalled.')) return;
        this.servers.regenerateToken(this.id).subscribe({
            next: r => this.installCommand.set(r.installCommand),
            error: err => this.error.set(errorMessage(err, 'Failed'))
        });
    }

    remove(): void {
        const s = this.server();
        if (!s || !confirm(`Remove "${s.name}" and all its metrics?`)) return;
        this.servers.deleteServer(this.id).subscribe({
            next: () => this.router.navigate(['/dashboard']),
            error: err => this.error.set(errorMessage(err, 'Failed'))
        });
    }
}
