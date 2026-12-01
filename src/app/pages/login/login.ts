import { Component, OnInit, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { AuthService } from '../../services/auth';

@Component({
    selector: 'app-login',
    imports: [
        FormsModule,
        RouterLink,
    ],
    templateUrl: './login.html',
    styleUrl: './login.css'
})
export class Login implements OnInit {

    email = '';
    password = '';

    error = signal('');
    loading = signal(false);
    registrationOpen = signal(false);

    constructor(
        private authService: AuthService,
        private router: Router
    ) {}

    ngOnInit(): void {
        if (this.authService.isLoggedIn()) {
            this.router.navigate(['/dashboard']);
            return;
        }
        this.authService.status().subscribe({
            next: s => this.registrationOpen.set(s.registrationOpen),
            error: () => this.error.set('Cannot reach the API.')
        });
    }

    login(): void {
        this.error.set('');
        this.loading.set(true);

        this.authService.login({
            email: this.email,
            password: this.password
        }).subscribe({
            next: (response) => {
                this.authService.saveToken(response.token);
                this.router.navigate(['/dashboard']);
            },

            error: (error) => {
                this.loading.set(false);
                this.error.set(error.error?.error || 'Login failed');
            }
        });
    }
}
