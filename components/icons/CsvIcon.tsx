
import React from 'react';

export const CsvIcon: React.FC<React.SVGProps<SVGSVGElement>> = (props) => (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M14.5 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V7.5L14.5 2z"/>
        <polyline points="14 2 14 8 20 8"/>
        <path d="M12 18h-2a2 2 0 0 1-2-2v-4a2 2 0 0 1 2-2h2v8z"/>
        <path d="m17 12-2 3 2 3"/>
        <path d="m8 12 2 3-2 3"/>
    </svg>
);
