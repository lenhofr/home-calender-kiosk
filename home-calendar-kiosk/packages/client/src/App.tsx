import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import MonthView from './pages/MonthView';
import WeekView from './pages/WeekView';
import DayView from './pages/DayView';
import Loader from './components/Loader';
import ThemeToggle from './components/ThemeToggle';

const App: React.FC = () => {
    return (
        <BrowserRouter>
            <div className="app">
                <ThemeToggle />
                <React.Suspense fallback={<Loader />}>
                    <Routes>
                        <Route path="/month" element={<MonthView />} />
                        <Route path="/week" element={<WeekView />} />
                        <Route path="/day" element={<DayView />} />
                        <Route index element={<MonthView />} />
                    </Routes>
                </React.Suspense>
            </div>
        </BrowserRouter>
    );
};

export default App;