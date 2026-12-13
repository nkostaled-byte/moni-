import React from 'react';

interface SectionHeaderProps {
  indexLabel: string;
  title: string;
  subtitle?: string;
  dark?: boolean;
}

export const SectionHeader: React.FC<SectionHeaderProps> = ({
  indexLabel,
  title,
  subtitle,
  dark = false,
}) => {
  return (
    <header className={`sec-head ${dark ? 'sec-head--dark' : ''}`}>
      <div className="sec-head-top">
        <div className="sec-index">
          <span className="sec-index-sq" aria-hidden="true" />
          <span>{indexLabel}</span>
        </div>
        <svg
          className="sec-cross"
          viewBox="0 0 24 24"
          fill="none"
          stroke="currentColor"
          strokeWidth="1.2"
          aria-hidden="true"
        >
          <circle cx="12" cy="12" r="5" />
          <line x1="12" y1="2" x2="12" y2="22" />
          <line x1="2" y1="12" x2="22" y2="12" />
        </svg>
      </div>
      <div className="sec-head-row">
        <h2 className="sec-title">{title}</h2>
        {subtitle && <p className="sec-sub">{subtitle}</p>}
      </div>
      <div className="sec-rule" aria-hidden="true" />
    </header>
  );
};
