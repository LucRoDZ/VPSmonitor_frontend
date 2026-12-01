import { Component, ElementRef, OnDestroy, OnInit, signal, viewChild } from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';

import { Container, ContainerStats, DockerAction, DockerService, Project } from '../../services/docker';
import { errorMessage, formatBytes, refreshMs } from '../../services/format';

@Component({
    selector: 'app-projects',
    imports: [DecimalPipe, FormsModule],
    templateUrl: './projects.html',
    styleUrl: './projects.css'
})
export class Projects implements OnInit, OnDestroy {

    projects = signal<Project[]>([]);
    stats = signal<{ [id: string]: ContainerStats }>({});
    loaded = signal(false);
    error = signal('');
    busy = signal<{ [key: string]: boolean }>({});
    collapsed = signal<{ [name: string]: boolean }>({});
    toast = signal<{ text: string; error: boolean } | null>(null);

    logs = signal<{ id: string; name: string; text: string; loading: boolean } | null>(null);
    logTail = 200;
    logBox = viewChild<ElementRef<HTMLPreElement>>('logBox');

    formatBytes = formatBytes;

    private timer: any;
    private toastTimer: any;

    constructor(private docker: DockerService) {}

    ngOnInit(): void {
        this.load();
        this.timer = setInterval(() => this.load(), refreshMs());
    }

    ngOnDestroy(): void {
        clearInterval(this.timer);
        clearTimeout(this.toastTimer);
    }

    load(): void {
        this.docker.getProjects().subscribe({
            next: p => {
                this.projects.set(p);
                this.loaded.set(true);
                this.error.set('');
            },
            error: err => this.error.set(errorMessage(err, 'Cannot load Docker projects'))
        });
        this.docker.getStats().subscribe({ next: s => this.stats.set(s), error: () => {} });
    }

    projectAction(p: Project, action: DockerAction): void {
        if (action !== 'start' && !confirm(`${action === 'stop' ? 'Stop' : 'Restart'} every container of "${p.name}"?`)) {
            return;
        }
        this.run(`p:${p.name}`, this.docker.projectAction(p.name, action));
    }

    containerAction(c: Container, action: DockerAction): void {
        if (action === 'stop' && !confirm(`Stop container "${c.name}"?`)) return;
        this.run(`c:${c.id}`, this.docker.containerAction(c.id, action));
    }

    private run(key: string, obs: ReturnType<DockerService['containerAction']>): void {
        this.busy.update(b => ({ ...b, [key]: true }));
        obs.subscribe({
            next: r => {
                this.showToast(r.message, false);
                this.done(key);
            },
            error: err => {
                this.showToast(errorMessage(err, 'Action failed'), true);
                this.done(key);
            }
        });
    }

    private done(key: string): void {
        this.busy.update(b => ({ ...b, [key]: false }));
        this.load();
    }

    isBusy(key: string): boolean {
        return !!this.busy()[key];
    }

    toggle(name: string): void {
        this.collapsed.update(c => ({ ...c, [name]: !c[name] }));
    }

    showToast(text: string, error: boolean): void {
        clearTimeout(this.toastTimer);
        this.toast.set({ text, error });
        this.toastTimer = setTimeout(() => this.toast.set(null), 4000);
    }

    openLogs(c: Container): void {
        this.logs.set({ id: c.id, name: c.name, text: '', loading: true });
        this.fetchLogs();
    }

    fetchLogs(): void {
        const current = this.logs();
        if (!current) return;
        this.logs.set({ ...current, loading: true });
        this.docker.getLogs(current.id, this.logTail).subscribe({
            next: r => {
                this.logs.set({ ...current, text: r.logs || '(no output)', loading: false });
                setTimeout(() => {
                    const el = this.logBox()?.nativeElement;
                    if (el) el.scrollTop = el.scrollHeight;
                });
            },
            error: err => this.logs.set({ ...current, text: errorMessage(err, 'Cannot load logs'), loading: false })
        });
    }

    closeLogs(): void {
        this.logs.set(null);
    }
}
