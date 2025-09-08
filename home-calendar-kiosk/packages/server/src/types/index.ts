export type CalendarEvent = {
    id: string;
    summary: string;
    start: {
        dateTime: string;
        timeZone: string;
    };
    end: {
        dateTime: string;
        timeZone: string;
    };
};

export type CalendarResponse = {
    events: CalendarEvent[];
};

export type UserCredentials = {
    clientId: string;
    clientSecret: string;
    refreshToken: string;
};