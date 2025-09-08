export interface CalendarEvent {
    id: string;
    summary: string;
    description?: string;
    start: {
        dateTime?: string;
        date?: string;
    };
    end: {
        dateTime?: string;
        date?: string;
    };
}

export interface Calendar {
    events: CalendarEvent[];
    timeZone: string;
}

export interface DateRange {
    start: Date;
    end: Date;
}