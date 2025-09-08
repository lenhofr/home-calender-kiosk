import React from 'react';
import useCalendar from '../hooks/useCalendar';
import CalendarWeek from '../components/CalendarWeek';
import { useNavigate } from 'react-router-dom';
import Loader from '../components/Loader';
import FooterNav from '../components/FooterNav';
import ViewSwitcher from '../components/ViewSwitcher';

const WeekView: React.FC = () => {
    const { events, loading, selectedDate, prev, next, today } = useCalendar('week');
    const navigate = useNavigate();

    if (loading) {
        return <Loader />;
    }

    return (
        <div>
            <ViewSwitcher />
            <CalendarWeek
                events={events}
                selectedDate={selectedDate}
                onSelectDate={(d) => navigate(`/day?date=${d.toISOString()}`)}
            />
            <FooterNav onPrev={prev} onToday={today} onNext={next} />
        </div>
    );
};

export default WeekView;