import { Component, OnInit, computed, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

import { AuthService, UserProfile } from '../../services/auth';
import { errorMessage } from '../../services/format';

@Component({
    imports: [FormsModule],
    selector: 'app-profile',
    styleUrl: './profile.css',
    templateUrl: './profile.html',
})
export class Profile implements OnInit {

    user = signal<UserProfile | null>(null);
    initials = computed(() => (this.user()?.username || '?').slice(0, 2).toUpperCase());

    username = '';
    email = '';
    currentPassword = '';
    newPassword = '';

    message = signal('');
    error = signal('');

    constructor(private auth: AuthService) {}

    ngOnInit(): void {
        this.auth.me().subscribe(u => {
            this.user.set(u);
            this.username = u.username;
            this.email = u.email;
        });
    }

    save(): void {
        this.message.set('');
        this.error.set('');
        this.auth.updateMe({
            username: this.username,
            email: this.email,
            currentPassword: this.currentPassword || undefined,
            newPassword: this.newPassword || undefined
        }).subscribe({
            next: r => {
                this.auth.saveToken(r.token);
                this.currentPassword = '';
                this.newPassword = '';
                this.message.set('Profile saved.');
                this.ngOnInit();
            },
            error: err => this.error.set(errorMessage(err, 'Save failed'))
        });
    }
}
