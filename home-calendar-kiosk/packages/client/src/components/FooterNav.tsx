import React from 'react';

type Props = {
  onPrev: () => void;
  onToday: () => void;
  onNext: () => void;
};

const FooterNav: React.FC<Props> = ({ onPrev, onToday, onNext }) => {
  return (
    <nav className="footer-nav" role="navigation" aria-label="Calendar navigation">
      <button className="footer-button" onClick={onPrev}>Prev</button>
      <button className="footer-button" onClick={onToday}>Today</button>
      <button className="footer-button" onClick={onNext}>Next</button>
    </nav>
  );
};

export default FooterNav;
