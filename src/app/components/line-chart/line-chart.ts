import { Component, computed, input } from '@angular/core';

export interface ChartSeries {
    label: string;
    color: string;
    values: (number | null)[];
}

// Minimal dependency-free SVG line chart.
@Component({
    selector: 'app-line-chart',
    templateUrl: './line-chart.html',
    styleUrl: './line-chart.css'
})
export class LineChart {

    series = input<ChartSeries[]>([]);
    timestamps = input<(string | Date)[]>([]);
    /** Fixed max of the Y axis (e.g. 100 for percentages). Auto when omitted. */
    max = input<number | null>(null);
    format = input<(v: number) => string>(v => v.toFixed(0));

    readonly width = 500;
    readonly height = 200;
    readonly padLeft = 52;
    readonly padBottom = 22;

    yMax = computed(() => {
        const fixed = this.max();
        if (fixed !== null) return fixed;
        let m = 0;
        for (const s of this.series()) for (const v of s.values) if (v !== null && v > m) m = v;
        return m > 0 ? m * 1.15 : 1;
    });

    gridLines = computed(() => {
        const max = this.yMax();
        return [0, 0.25, 0.5, 0.75, 1].map(f => ({
            y: this.y(max * f),
            label: this.format()(max * f)
        }));
    });

    paths = computed(() => this.series().map(s => {
        const n = s.values.length;
        let d = '';
        s.values.forEach((v, i) => {
            if (v === null) return;
            const x = this.x(i, n);
            d += `${d ? 'L' : 'M'}${x.toFixed(1)},${this.y(v).toFixed(1)}`;
        });
        const last = [...s.values].reverse().find(v => v !== null) ?? null;
        return { ...s, d, last: last === null ? '–' : this.format()(last) };
    }));

    timeLabels = computed(() => {
        const ts = this.timestamps();
        if (ts.length < 2) return [];
        const idx = [0, Math.floor(ts.length / 2), ts.length - 1];
        return idx.map(i => ({
            x: this.x(i, ts.length),
            label: new Date(ts[i]).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
        }));
    });

    private x(i: number, n: number): number {
        const w = this.width - this.padLeft - 8;
        return this.padLeft + (n <= 1 ? w : (i / (n - 1)) * w);
    }

    private y(v: number): number {
        const h = this.height - this.padBottom - 8;
        return 8 + h - (Math.min(v, this.yMax()) / this.yMax()) * h;
    }
}
