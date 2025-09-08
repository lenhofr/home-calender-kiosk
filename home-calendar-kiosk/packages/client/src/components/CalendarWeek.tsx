import React from 'react';
import { CalendarEvent } from '../types';

type Props = {
    events: CalendarEvent[];
    selectedDate: Date;
    onSelectDate?: (date: Date) => void;
};

function getMonday(d: Date) {
    const x = new Date(d);
    const day = x.getDay(); // 0 (Sun) - 6 (Sat)
    const diff = x.getDate() - day + (day === 0 ? -6 : 1); // adjust to Monday
    x.setDate(diff);
    x.setHours(0,0,0,0);
    return x;
}

const CalendarWeek: React.FC<Props> = ({ events, selectedDate, onSelectDate }) => {
    const weekStart = getMonday(selectedDate);
    const days = Array.from({ length: 7 }, (_, i) => {
        const d = new Date(weekStart);
        d.setDate(weekStart.getDate() + i);
        return d;
    });
    const today = new Date();

    return (
        <div className="calendar-week">
            <div className="week-header">
                {days.map((day, index) => {
                    const isToday = day.toDateString() === today.toDateString();
                    return (
                        <div key={index} className={"day-header" + (isToday ? " today" : "") }>
                            {day.toLocaleDateString('en-US', { weekday: 'short' })}
                        </div>
                    );
                })}
            </div>
            <div className="week-body">
                {days.map((day, index) => {
                    const isToday = day.toDateString() === today.toDateString();
                    const dayEvents = events.filter(ev => {
                        const evStart = ev.start instanceof Date ? ev.start : new Date(ev.start);
                        return evStart.getFullYear() === day.getFullYear() && evStart.getMonth() === day.getMonth() && evStart.getDate() === day.getDate();
                    });
                    return (
                        <div
                            key={index}
                            className={"day-body" + (isToday ? " today" : "")}
                            onClick={() => onSelectDate && onSelectDate(day)}
                            style={{ cursor: onSelectDate ? 'pointer' : 'default' }}
                        >
                            <h3>{day.toLocaleDateString()}</h3>
                            <ul>
                                {dayEvents.length === 0 && <li style={{ listStyle: 'none', opacity: 0.5 }}>No events</li>}
                                {dayEvents.map(event => {
                                    const startTime = new Date(event.start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                                    return (
                                        <li key={event.id} className="event-item">
                                            <div className="event-title">{event.title}</div>
                                            <ul className="event-sublist">
                                                <li className="event-time">{startTime}</li>
                                            </ul>
                                        </li>
                                    );
                                })}
                            </ul>
                        </div>
                    );
                })}
            </div>
        </div>
    );
};

export default CalendarWeek;