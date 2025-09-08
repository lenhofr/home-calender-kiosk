import React from 'react';
import { CalendarEvent } from '../types';

type Props = {
    events: CalendarEvent[];
    selectedDate: Date;
    onSelectDate?: (date: Date) => void;
};

const CalendarMonth: React.FC<Props> = ({ events, selectedDate, onSelectDate }) => {
    const currentMonth = selectedDate;

        const renderDays = () => {
        const daysInMonth = new Date(currentMonth.getFullYear(), currentMonth.getMonth() + 1, 0).getDate();
        const firstDay = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), 1).getDay();
        const days: React.ReactNode[] = [];

        for (let i = 0; i < firstDay; i++) {
            days.push(<div className="empty-day" key={`empty-${i}`}></div>);
        }

        for (let day = 1; day <= daysInMonth; day++) {
            const date = new Date(currentMonth.getFullYear(), currentMonth.getMonth(), day);
            const dayEvents = events.filter((event: CalendarEvent) => new Date(event.start).toDateString() === date.toDateString());
            const isToday = (() => {
                const now = new Date();
                return now.getFullYear() === date.getFullYear() &&
                    now.getMonth() === date.getMonth() &&
                    now.getDate() === date.getDate();
            })();

            days.push(
                <div
                    className={"calendar-day" + (isToday ? " today" : "")}
                    key={day}
                    onClick={() => onSelectDate && onSelectDate(date)}
                    style={{ cursor: onSelectDate ? 'pointer' : 'default' }}
                >
                    <span>{day}</span>
                    {dayEvents.map(event => (
                        <div key={event.id} className="event">
                            {event.title}
                        </div>
                    ))}
                </div>
            );
        }

        return days;
    };

    return (
        <div className="calendar-month">
            <header>
                <h2>{currentMonth.toLocaleString('default', { month: 'long', year: 'numeric' })}</h2>
            </header>
                <div className="day-names">
                    {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((d) => (
                        <div key={d}>{d}</div>
                    ))}
                </div>
            <div className="calendar-grid">{renderDays()}</div>
        </div>
    );
};

export default CalendarMonth;