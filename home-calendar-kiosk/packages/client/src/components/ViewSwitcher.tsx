import React from 'react';
import { Link, useLocation } from 'react-router-dom';

const tabs = [
  { label: 'Month', to: '/month' },
  { label: 'Week', to: '/week' },
  { label: 'Day', to: '/day' },
];

const ViewSwitcher: React.FC = () => {
  const location = useLocation();
  return (
    <div className="view-switcher" role="tablist" aria-label="Select calendar view">
      {tabs.map((t) => {
        const active = location.pathname === t.to || (location.pathname === '/' && t.to === '/month');
        return (
          <Link
            key={t.to}
            to={t.to}
            role="tab"
            aria-selected={active}
            className={`view-tab${active ? ' active' : ''}`}
          >
            {t.label}
          </Link>
        );
      })}
    </div>
  );
};

export default ViewSwitcher;
