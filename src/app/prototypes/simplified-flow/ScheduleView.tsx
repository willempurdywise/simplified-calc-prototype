import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { X, ChevronDown } from 'lucide-react';
import Button from '@/app/components/Button';

interface ScheduleViewProps {
  direction: 'forward' | 'backward';
  onConfirm: () => void;
  onSendNow: () => void;
  onBack: () => void;
}

export function ScheduleView({ direction, onConfirm, onSendNow, onBack }: ScheduleViewProps) {
  const [selectedDate, setSelectedDate] = useState('');

  const variants = {
    enter: (direction: 'forward' | 'backward') => ({
      x: direction === 'forward' ? '100%' : '-100%',
    }),
    center: {
      x: 0,
    },
    exit: (direction: 'forward' | 'backward') => ({
      x: direction === 'forward' ? '-100%' : '100%',
    }),
  };

  return (
    <motion.div
      className="h-full bg-wise-background-screen flex flex-col absolute inset-0"
      custom={direction}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
    >
      {/* Header */}
      <div className="px-4 py-4 flex justify-start items-center">
        <Button variant="neutral-grey" size="medium" iconOnly onClick={onBack}>
          <X className="h-6 w-6" />
        </Button>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4 py-4">
        {/* Title */}
        <div className="mb-6">
          <h2 className="font-wise text-3xl uppercase font-extrabold text-wise-content-primary leading-tight mb-4">
            Create a scheduled or recurring transfer
          </h2>
          <p className="text-wise-content-secondary text-base">
            You can choose to send this transfer at a later date, and whether it repeats. You&apos;ll need to have added a currency to your account to schedule transfers.
          </p>
        </div>

        {/* Date Selector */}
        <div className="mb-8">
          <label className="text-sm font-semibold text-wise-content-primary mb-2 block">Date</label>
          <div className="relative">
            <select
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              className="w-full px-4 py-4 border border-wise-interactive-secondary rounded-xl text-wise-content-primary appearance-none bg-white focus:border-wise-interactive-primary cursor-pointer"
            >
              <option value="">Select a date</option>
              <option value="tomorrow">Tomorrow</option>
              <option value="next-week">Next week</option>
              <option value="custom">Custom date</option>
            </select>
            <ChevronDown className="absolute right-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-wise-content-tertiary pointer-events-none" />
          </div>
        </div>
      </div>

      {/* Footer Buttons */}
      <div className="px-4 pb-6 space-y-3">
        <Button
          variant="primary"
          size="large"
          onClick={onConfirm}
          disabled={!selectedDate}
          className="w-full"
        >
          Set schedule
        </Button>
        <Button
          variant="neutral"
          size="large"
          onClick={onSendNow}
          className="w-full"
        >
          Send now instead
        </Button>
      </div>
    </motion.div>
  );
}
