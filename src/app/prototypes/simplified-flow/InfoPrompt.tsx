'use client';

import React from 'react';

interface InfoPromptProps {
  message: string;
  onDismiss?: () => void;
}

export default function InfoPrompt({ message, onDismiss }: InfoPromptProps) {
  return (
    <div className="rounded-2xl px-4 py-3 flex items-start gap-3" style={{ backgroundColor: 'rgba(62, 59, 7, 0.08)' }}>
      {/* Info Icon - 24x24 circular container with grey background */}
      <div className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center" style={{ backgroundColor: '#454745' }}>
        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path fillRule="evenodd" clipRule="evenodd" d="M7.66667 2.66699C8.21893 2.66699 8.66667 3.11471 8.66667 3.66699C8.66667 4.21928 8.21893 4.66699 7.66667 4.66699C7.1144 4.66699 6.66667 4.21928 6.66667 3.66699C6.66667 3.11471 7.1144 2.66699 7.66667 2.66699ZM8.66667 6.66699C8.66667 6.2988 8.3682 6.00033 8 6.00033H6V7.33366H7.33333V12.0003H6V13.3337H10V12.0003H8.66667V6.66699Z" fill="white"/>
        </svg>
      </div>

      {/* Message */}
      <div className="flex-1 text-sm" style={{ color: '#454745', lineHeight: '135%' }}>
        {message}
      </div>

      {/* Close Button - 24x24 circular container */}
      {onDismiss && (
        <button
          onClick={onDismiss}
          className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center hover:opacity-70 transition-opacity"
          style={{ backgroundColor: 'rgba(62, 59, 7, 0.08)' }}
          aria-label="Dismiss notification"
        >
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 4L4 12M4 4L12 12" stroke="#0E0F0C" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
          </svg>
        </button>
      )}
    </div>
  );
}
