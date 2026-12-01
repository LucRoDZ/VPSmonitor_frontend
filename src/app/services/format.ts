// Small display helpers shared by pages.

export function formatBytes(bytes: number | null | undefined, decimals = 1): string {
    if (bytes === null || bytes === undefined || !isFinite(bytes)) return '–';
    const units = ['B', 'KB', 'MB', 'GB', 'TB'];
    let i = 0;
    let v = bytes;
    while (v >= 1024 && i < units.length - 1) {
        v /= 1024;
        i++;
    }
    return `${v.toFixed(i === 0 ? 0 : decimals)} ${units[i]}`;
}

export function timeAgo(date: string | number | Date | null | undefined): string {
    if (!date) return 'never';
    const s = Math.round((Date.now() - new Date(date).getTime()) / 1000);
    if (s < 60) return `${Math.max(s, 0)} s ago`;
    if (s < 3600) return `${Math.floor(s / 60)} min ago`;
    if (s < 86400) return `${Math.floor(s / 3600)} h ago`;
    return `${Math.floor(s / 86400)} d ago`;
}

export function refreshMs(): number {
    const v = parseInt(localStorage.getItem('refreshInterval') || '15', 10);
    return (isFinite(v) && v >= 5 ? v : 15) * 1000;
}

export function errorMessage(err: any, fallback: string): string {
    return err?.error?.error || err?.message || fallback;
}
