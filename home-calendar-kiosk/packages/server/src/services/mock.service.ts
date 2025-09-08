// Generates deterministic-ish mock events for a given date range

type MockEvent = {
  id: string;
  title: string;
  start: string; // ISO
  end: string;   // ISO
  description?: string;
  location?: string;
};

function clone(d: Date) {
  return new Date(d.getTime());
}

function setHM(d: Date, h: number, m: number) {
  const x = clone(d);
  x.setHours(h, m, 0, 0);
  return x;
}

export function generateMockEvents(startISO: string, endISO: string): MockEvent[] {
  const start = new Date(startISO);
  const end = new Date(endISO);
  const events: MockEvent[] = [];

  // Add an all-day recurring-like event on the 1st of each month (Rent Due)
  const firstOfMonth = new Date(start.getFullYear(), start.getMonth(), 1);
  if (firstOfMonth >= start && firstOfMonth < end) {
    const allDayStart = new Date(firstOfMonth);
    const allDayEnd = new Date(firstOfMonth);
    allDayEnd.setDate(allDayEnd.getDate() + 1); // exclusive end convention
    events.push({
      id: `mock-all-${allDayStart.toISOString().slice(0, 10)}`,
      title: 'Rent Due',
      start: allDayStart.toISOString(),
      end: allDayEnd.toISOString(),
      description: 'Remember to pay rent',
    });
  }

  // Iterate each day in range and sprinkle a few events
  for (let d = new Date(start); d < end; d.setDate(d.getDate() + 1)) {
    const day = new Date(d);
    const weekday = day.getDay(); // 0 Sun .. 6 Sat

    // Morning standup on weekdays 09:00-09:30
    if (weekday >= 1 && weekday <= 5) {
      const s = setHM(day, 9, 0);
      const e = setHM(day, 9, 30);
      events.push({
        id: `mock-standup-${s.toISOString()}`,
        title: 'Family Check-in',
        start: s.toISOString(),
        end: e.toISOString(),
        description: 'Quick sync on the day plan',
      });
    }

    // Soccer practice Tue/Thu 17:00-18:30
    if (weekday === 2 || weekday === 4) {
      const s = setHM(day, 17, 0);
      const e = setHM(day, 18, 30);
      events.push({
        id: `mock-soccer-${s.toISOString()}`,
        title: 'Soccer Practice',
        start: s.toISOString(),
        end: e.toISOString(),
        location: 'Community Field',
      });
    }

    // Date night Fri 19:00-21:00
    if (weekday === 5) {
      const s = setHM(day, 19, 0);
      const e = setHM(day, 21, 0);
      events.push({
        id: `mock-date-${s.toISOString()}`,
        title: 'Date Night',
        start: s.toISOString(),
        end: e.toISOString(),
      });
    }

    // Chores Sat 10:00-12:00
    if (weekday === 6) {
      const s = setHM(day, 10, 0);
      const e = setHM(day, 12, 0);
      events.push({
        id: `mock-chores-${s.toISOString()}`,
        title: 'House Chores',
        start: s.toISOString(),
        end: e.toISOString(),
        description: 'Laundry, vacuum, garden',
      });
    }
  }

  return events;
}
