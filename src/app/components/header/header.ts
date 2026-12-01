import { Component, OnDestroy, OnInit, signal } from '@angular/core';
import { Router, RouterLink } from '@angular/router';

import { AuthService } from '../../services/auth';
import { AlertsService } from '../../services/alerts';

@Component({
    selector: 'app-header',
    imports: [RouterLink],
    templateUrl: './header.html',
    styleUrl: './header.css'
})
export class Header implements OnInit, OnDestroy {

    unread = signal(0);
    private timer: any;

    constructor(
        private authService: AuthService,
        private alertsService: AlertsService,
        private router: Router
    ) {}

    ngOnInit(): void {
        this.loadUnread();
        this.timer = setInterval(() => this.loadUnread(), 30000);
    }

    ngOnDestroy(): void {
        clearInterval(this.timer);
    }

    loadUnread(): void {
        if (!this.authService.isLoggedIn()) return;
        this.alertsService.getAlerts(1).subscribe({
            next: r => this.unread.set(r.unread),
            error: () => {}
        });
    }

    logout(): void {
        this.authService.logout();
        this.router.navigate(['/login']);
    }
}
