import { useEffect, useMemo, useState } from 'react';
import { fetchCalendarEventsByRange } from '../utils/api';
import { CalendarEvent, CalendarView } from '../types';

function startOfDay(d: Date) {
    const x = new Date(d);
    x.setHours(0, 0, 0, 0);
    return x;
}

function endOfDay(d: Date) {
    const x = new Date(d);
    x.setHours(23, 59, 59, 999);
    return x;
}

function startOfWeek(d: Date) {
    const x = new Date(d);
    const day = x.getDay();
    const diff = x.getDate() - day + (day === 0 ? -6 : 1);
    x.setDate(diff);
    return startOfDay(x);
}

function endOfWeek(d: Date) {
    const s = startOfWeek(d);
    const e = new Date(s);
    e.setDate(s.getDate() + 6);
    return endOfDay(e);
}

function startOfMonth(d: Date) {
    const x = new Date(d.getFullYear(), d.getMonth(), 1);
    return startOfDay(x);
}

function endOfMonth(d: Date) {
    const x = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    return endOfDay(x);
}

export default function useCalendar(view: CalendarView = 'month', initialDate: Date = new Date()) {
    const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
    const [events, setEvents] = useState<CalendarEvent[]>([]);
    const [loading, setLoading] = useState<boolean>(true);
    const [error, setError] = useState<Error | null>(null);

    const { start, end } = useMemo(() => {
        if (view === 'day') return { start: startOfDay(selectedDate), end: endOfDay(selectedDate) };
        if (view === 'week') return { start: startOfWeek(selectedDate), end: endOfWeek(selectedDate) };
        return { start: startOfMonth(selectedDate), end: endOfMonth(selectedDate) };
    }, [view, selectedDate]);

    useEffect(() => {
        let alive = true;
        (async () => {
            try {
                setLoading(true);
                const data = await fetchCalendarEventsByRange(start, end);
                if (alive) setEvents(data);
            } catch (e: any) {
                if (alive) setError(e);
            } finally {
                if (alive) setLoading(false);
            }
        })();
        return () => {
            alive = false;
        };
    }, [start, end]);

    const next = () => {
        const d = new Date(selectedDate);
        if (view === 'day') d.setDate(d.getDate() + 1);
        else if (view === 'week') d.setDate(d.getDate() + 7);
        else d.setMonth(d.getMonth() + 1);
        setSelectedDate(d);
    };

    const prev = () => {
        const d = new Date(selectedDate);
        if (view === 'day') d.setDate(d.getDate() - 1);
        else if (view === 'week') d.setDate(d.getDate() - 7);
        else d.setMonth(d.getMonth() - 1);
        setSelectedDate(d);
    };

        const today = () => {
            setSelectedDate(new Date());
        };

        return { events, loading, error, selectedDate, start, end, next, prev, today };
}
