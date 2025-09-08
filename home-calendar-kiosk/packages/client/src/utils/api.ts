import { CalendarEvent } from '../types';

function iso(date: Date) {
  return date.toISOString();
}

export async function fetchCalendarEventsByRange(start: Date, end: Date): Promise<CalendarEvent[]> {
  const params = new URLSearchParams({ start: iso(start), end: iso(end) });
  const res = await fetch(`/api/calendar/events?${params.toString()}`);
  if (!res.ok) throw new Error(`Failed to fetch events: ${res.status}`);
  const data = await res.json();
  // Normalize to client CalendarEvent type
  return (data as any[]).map((e) => ({
    id: e.id,
    title: e.title,
    start: new Date(e.start),
    end: new Date(e.end),
    description: e.description,
    location: e.location,
  }));
}
