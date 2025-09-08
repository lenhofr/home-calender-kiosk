import React from 'react';
import useCalendar from '../hooks/useCalendar';
import { useLocation } from 'react-router-dom';
import CalendarDay from '../components/CalendarDay';
import Loader from '../components/Loader';
import ViewSwitcher from '../components/ViewSwitcher';
import FooterNav from '../components/FooterNav';

const DayView: React.FC = () => {
    const location = useLocation();
    const params = new URLSearchParams(location.search);
    const dateParam = params.get('date');
    const initial = dateParam ? new Date(dateParam) : new Date();
    const { events, loading, error, selectedDate, prev, next, today } = useCalendar('day', initial);

    if (loading) {
        return <Loader />;
    }

    if (error) {
    return <div>Error loading events: {error.message}</div>;
    }

    return (
        <div>
            <ViewSwitcher />
            <CalendarDay events={events} selectedDate={selectedDate} />
            <FooterNav onPrev={prev} onToday={today} onNext={next} />
        </div>
    );
};

export default DayView;