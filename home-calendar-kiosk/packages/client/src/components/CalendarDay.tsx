import React from 'react';
import { CalendarEvent } from '../types';

type Props = {
    events: CalendarEvent[];
    selectedDate: Date;
};

const CalendarDay: React.FC<Props> = ({ events, selectedDate }) => {
    return (
        <div className="calendar-day">
            <h2>{selectedDate.toLocaleDateString()}</h2>
            <ul>
                {events.length > 0 ? (
                    events.map((event) => (
                        <li key={event.id}>
                            <strong>{event.title}</strong>
                            <p>
                                {event.start.toLocaleTimeString()} - {event.end.toLocaleTimeString()}
                            </p>
                            {event.description && <p>{event.description}</p>}
                        </li>
                    ))
                ) : (
                    <p>No events for today.</p>
                )}
            </ul>
        </div>
    );
};

export default CalendarDay;