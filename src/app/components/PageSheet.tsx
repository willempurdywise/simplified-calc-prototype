'use client';

import React, { useEffect, useState } from 'react';

interface PageSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  level?: number; // 0, 1, 2 for stack depth
}

export function PageSheet({ isOpen, onClose, children, level = 0 }: PageSheetProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setIsVisible(true);
      // Trigger animation after paint
      requestAnimationFrame(() => {
        setIsAnimating(true);
      });
    } else {
      setIsAnimating(false);
      // Wait for animation to finish before hiding
      const timer = setTimeout(() => setIsVisible(false), 300);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  if (!isVisible) return null;

  const zIndex = 50 + level;
  const translateX = isAnimating ? 0 : 100;

  return (
    <div
      className="absolute left-0 right-0 bottom-0 bg-wise-background-screen flex flex-col transition-transform duration-300 ease-out"
      style={{
        top: '44px',
        borderTopLeftRadius: '2.5rem',
        borderTopRightRadius: '2.5rem',
        zIndex,
        transform: `translateX(${translateX}%)`,
      }}
    >
      {children}
    </div>
  );
}
