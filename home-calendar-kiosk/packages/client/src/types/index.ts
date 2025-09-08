export type CalendarEvent = {
  id: string;
  title: string;
  start: Date;
  end: Date;
  description?: string;
  location?: string;
};

export type CalendarView = 'month' | 'week' | 'day';

export type CalendarState = {
  events: CalendarEvent[];
  selectedDate: Date;
  view: CalendarView;
};

export type FetchEventsResponse = {
  events: CalendarEvent[];
  nextPageToken?: string;
};