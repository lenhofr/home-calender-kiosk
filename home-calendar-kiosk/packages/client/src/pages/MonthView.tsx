import React from 'react';
import CalendarMonth from '../components/CalendarMonth';
import FooterNav from '../components/FooterNav';
import ViewSwitcher from '../components/ViewSwitcher';
import useCalendar from '../hooks/useCalendar';
import { useNavigate } from 'react-router-dom';

const MonthView: React.FC = () => {
    const { events, loading, next, prev, today, selectedDate } = useCalendar('month');
    const navigate = useNavigate();

    if (loading) {
        return <div>Loading...</div>;
    }

    return (
        <div>
            <ViewSwitcher />
            <CalendarMonth
                events={events}
                selectedDate={selectedDate}
                onSelectDate={(d) => navigate(`/day?date=${d.toISOString()}`)}
            />
            <FooterNav onPrev={prev} onToday={today} onNext={next} />
        </div>
    );
};

export default MonthView;