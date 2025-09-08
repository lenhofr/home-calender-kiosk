import { google } from 'googleapis';
import { OAuth2Client } from 'google-auth-library';

// Simple in-memory TTL cache
type CacheEntry<T> = { data: T; expiresAt: number };
const cache = new Map<string, CacheEntry<any>>();

function getFromCache<T>(key: string): T | null {
    const entry = cache.get(key);
    if (!entry) return null;
    if (Date.now() > entry.expiresAt) {
        cache.delete(key);
        return null;
    }
    return entry.data as T;
}

function setCache<T>(key: string, data: T, ttlMs: number) {
    cache.set(key, { data, expiresAt: Date.now() + ttlMs });
}

function getOAuthClient(): OAuth2Client {
    const { GOOGLE_CALENDAR_CLIENT_ID, GOOGLE_CALENDAR_CLIENT_SECRET, GOOGLE_CALENDAR_REDIRECT_URI, GOOGLE_CALENDAR_REFRESH_TOKEN } = process.env as Record<string, string | undefined>;
    if (!GOOGLE_CALENDAR_CLIENT_ID || !GOOGLE_CALENDAR_CLIENT_SECRET || !GOOGLE_CALENDAR_REDIRECT_URI || !GOOGLE_CALENDAR_REFRESH_TOKEN) {
        throw new Error('Missing Google OAuth env vars: GOOGLE_CALENDAR_CLIENT_ID/SECRET/REDIRECT_URI/REFRESH_TOKEN');
    }
    const oauth2Client = new google.auth.OAuth2(
        GOOGLE_CALENDAR_CLIENT_ID,
        GOOGLE_CALENDAR_CLIENT_SECRET,
        GOOGLE_CALENDAR_REDIRECT_URI
    );
    oauth2Client.setCredentials({ refresh_token: GOOGLE_CALENDAR_REFRESH_TOKEN });
    return oauth2Client;
}

export async function getEventsRange(params: { calendarId: string; timeMin: string; timeMax: string; ttlMs?: number }) {
    const { calendarId, timeMin, timeMax, ttlMs = 60_000 } = params;
    const cacheKey = `${calendarId}:${timeMin}:${timeMax}`;
    const cached = getFromCache<any[]>(cacheKey);
    if (cached) return cached;

    const auth = getOAuthClient();
    const calendar = google.calendar({ version: 'v3', auth });
    const response = await calendar.events.list({
        calendarId,
        timeMin,
        timeMax,
        maxResults: 2500,
        singleEvents: true,
        orderBy: 'startTime',
    });
    const items = response.data.items || [];
    setCache(cacheKey, items, ttlMs);
    return items;
}
