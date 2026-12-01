import { Component, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { filter } from 'rxjs';

import { Header } from './components/header/header';
import { Sidebar } from './components/sidebar/sidebar';

@Component({
    selector: 'app-root',
    imports: [
        RouterOutlet,
        Header,
        Sidebar
    ],
    templateUrl: './app.html',
    styleUrl: './app.css'
})
export class App {

    // Login and register pages are shown without the app chrome.
    showChrome = signal(false);

    constructor(router: Router) {
        router.events
            .pipe(filter(e => e instanceof NavigationEnd))
            .subscribe(e => {
                const url = (e as NavigationEnd).urlAfterRedirects;
                this.showChrome.set(!url.startsWith('/login') && !url.startsWith('/register'));
            });
    }
}
