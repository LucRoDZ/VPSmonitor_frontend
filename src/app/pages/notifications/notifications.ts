import { Component, OnDestroy, OnInit, signal } from '@angular/core';

import { Alert, AlertsService } from '../../services/alerts';
import { refreshMs, timeAgo } from '../../services/format';

@Component({
    imports: [],
    selector: 'app-notifications',
    styleUrl: './notifications.css',
    templateUrl: './notifications.html',
})
export class Notifications implements OnInit, OnDestroy {

    alerts = signal<Alert[]>([]);
    unread = signal(0);
    loaded = signal(false);
    timeAgo = timeAgo;
    private timer: any;

    constructor(private alertsService: AlertsService) {}

    ngOnInit(): void {
        this.load();
        this.timer = setInterval(() => this.load(), refreshMs());
    }

    ngOnDestroy(): void {
        clearInterval(this.timer);
    }

    load(): void {
        this.alertsService.getAlerts(200).subscribe({
            next: r => {
                this.alerts.set(r.items);
                this.unread.set(r.unread);
                this.loaded.set(true);
            },
            error: () => {}
        });
    }

    markAllRead(): void {
        this.alertsService.markAllRead().subscribe(() => this.load());
    }

    clear(): void {
        if (!confirm('Delete all alerts?')) return;
        this.alertsService.clear().subscribe(() => this.load());
    }
}
