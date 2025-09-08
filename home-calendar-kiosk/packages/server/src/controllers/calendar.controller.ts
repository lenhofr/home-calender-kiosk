import { Request, Response } from 'express';
import { getEventsRange } from '../services/googleCalendar.service';
import { generateMockEvents } from '../services/mock.service';

type SimplifiedEvent = {
    id: string;
    title: string;
    start: string; // ISO
    end: string;   // ISO
    description?: string;
    location?: string;
};

function toISO(dateStr?: string, dateOnly?: string): string | null {
    if (dateStr) return dateStr;
    if (dateOnly) {
        // Treat all-day events as local midnight start; end will be next day midnight
        const d = new Date(dateOnly + 'T00:00:00');
        return d.toISOString();
    }
    return null;
}

export const getCalendarEvents = async (req: Request, res: Response) => {
    try {
        const { start, end } = req.query as { start?: string; end?: string };
        if (!start || !end) {
            return res.status(400).json({ error: 'Missing required query params: start, end (ISO strings)' });
        }
            const useMock = process.env.MOCK_MODE === 'true';
            if (useMock) {
                const mock = generateMockEvents(start, end);
                return res.status(200).json(mock);
            }

            const calendarId = process.env.CALENDAR_ID;
            if (!calendarId) {
                return res.status(500).json({ error: 'Server not configured: CALENDAR_ID missing' });
            }

            const items = await getEventsRange({ calendarId, timeMin: start, timeMax: end });
            const events: SimplifiedEvent[] = (items || []).map((e: any) => {
            const startISO = toISO(e.start?.dateTime, e.start?.date);
            let endISO = toISO(e.end?.dateTime, e.end?.date);
            // If end is a date-only (all-day), Google uses exclusive end date; normalize to previous day 23:59:59 if needed
            if (!e.end?.dateTime && e.end?.date && endISO) {
                const endDate = new Date(e.end.date + 'T00:00:00');
                // Subtract 1 millisecond to keep exclusive end semantics clear for UI ranges if needed
                endDate.setMilliseconds(endDate.getMilliseconds() - 1);
                endISO = endDate.toISOString();
            }
            return {
                id: e.id,
                title: e.summary || '(No title)',
                start: startISO || new Date().toISOString(),
                end: endISO || startISO || new Date().toISOString(),
                description: e.description,
                location: e.location,
            };
        });
        return res.status(200).json(events);
    } catch (error) {
        console.error('getCalendarEvents error', error);
        return res.status(500).json({ error: 'Failed to fetch events' });
    }
};
