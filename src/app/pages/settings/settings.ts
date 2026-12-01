import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AlertsService } from '../../services/alerts';
import { errorMessage } from '../../services/format';

@Component({
    imports: [FormsModule],
    selector: 'app-settings',
    styleUrl: './settings.css',
    templateUrl: './settings.html',
})
export class Settings implements OnInit {

    refreshInterval = parseInt(localStorage.getItem('refreshInterval') || '15', 10);
    cpuThreshold = 80;
    memoryThreshold = 85;
    diskThreshold = 85;
    containerAlerts = true;

    message = signal('');
    error = signal('');

    constructor(private alerts: AlertsService) {}

    ngOnInit(): void {
        this.alerts.getSettings().subscribe(s => {
            this.cpuThreshold = s.cpuThreshold;
            this.memoryThreshold = s.memoryThreshold;
            this.diskThreshold = s.diskThreshold;
            this.containerAlerts = s.containerAlerts;
        });
    }

    saveGeneral(): void {
        localStorage.setItem('refreshInterval', String(this.refreshInterval));
        this.flash('Refresh interval saved for this browser.');
    }

    saveMonitoring(): void {
        this.alerts.saveSettings({
            cpuThreshold: this.cpuThreshold,
            memoryThreshold: this.memoryThreshold,
            diskThreshold: this.diskThreshold,
            containerAlerts: this.containerAlerts
        }).subscribe({
            next: () => this.flash('Alert settings saved.'),
            error: err => {
                this.message.set('');
                this.error.set(errorMessage(err, 'Save failed'));
            }
        });
    }

    private flash(text: string): void {
        this.error.set('');
        this.message.set(text);
        setTimeout(() => this.message.set(''), 3000);
    }
}
