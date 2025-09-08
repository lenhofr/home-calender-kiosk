export function formatTime(date: Date): string {
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function getCurrentTime(): Date {
    return new Date();
}

export function isSameHour(date1: Date, date2: Date): boolean {
    return date1.getHours() === date2.getHours() && date1.getDate() === date2.getDate();
}

export function isToday(date: Date): boolean {
    const today = new Date();
    return date.getDate() === today.getDate() &&
           date.getMonth() === today.getMonth() &&
           date.getFullYear() === today.getFullYear();
}