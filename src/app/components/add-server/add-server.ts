import { Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

import { ServerService, AddServerResponse } from '../../services/server';
import { errorMessage } from '../../services/format';

@Component({
    selector: 'app-add-server',
    imports: [FormsModule, RouterLink],
    templateUrl: './add-server.html',
    styleUrl: './add-server.css'
})
export class AddServer {

    name = '';
    hostname = '';
    ip = '';

    created = signal<AddServerResponse | null>(null);
    error = signal('');
    copied = signal(false);

    constructor(private serverService: ServerService) {}

    addServer(): void {
        this.error.set('');
        this.serverService.addServer({ name: this.name, hostname: this.hostname, ip: this.ip }).subscribe({
            next: r => this.created.set(r),
            error: err => this.error.set(errorMessage(err, 'Failed to add server'))
        });
    }

    copy(text: string): void {
        navigator.clipboard?.writeText(text).then(() => {
            this.copied.set(true);
            setTimeout(() => this.copied.set(false), 2000);
        });
    }
}
