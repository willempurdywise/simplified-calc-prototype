'use client';

import React from 'react';
import { AnimatePresence } from 'motion/react';

interface PageSheetProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  level?: number; // 0, 1, 2 for stack depth
}

export function PageSheet({ isOpen, onClose, children, level = 0 }: PageSheetProps) {
  const zIndex = 100 + level;

  return (
    <AnimatePresence mode="wait">
      {isOpen && (
        <div
          style={{
            position: 'absolute',
            left: 0,
            right: 0,
            bottom: 0,
            top: 0,
            zIndex,
            pointerEvents: 'auto',
          }}
        >
          {children}
        </div>
      )}
    </AnimatePresence>
  );
}
