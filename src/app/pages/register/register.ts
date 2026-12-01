import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
    selector: 'app-register',
    imports: [
        FormsModule,
        RouterLink
    ],
    templateUrl: './register.html',
    styleUrl: './register.css'
})
export class Register implements OnInit {

    username = '';
    email = '';
    password = '';

    error = signal('');
    loading = signal(false);
    closed = signal(false);

    constructor(
        private authService: AuthService,
        private router: Router
    ) {}

    ngOnInit(): void {
        this.authService.status().subscribe({
            next: s => this.closed.set(!s.registrationOpen),
            error: () => {}
        });
    }

    register(): void {
        this.error.set('');
        this.loading.set(true);

        this.authService.register({
            username: this.username,
            email: this.email,
            password: this.password
        }).subscribe({
            next: (response) => {
                this.authService.saveToken(response.token);
                this.router.navigate(['/dashboard']);
            },

            error: (error) => {
                this.loading.set(false);
                this.error.set(error.error?.error || 'Registration failed');
            }
        });
    }
}
