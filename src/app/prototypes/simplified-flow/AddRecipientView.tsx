'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Camera } from 'lucide-react';
import Button from '../../components/Button';

interface AddRecipientViewProps {
  onClose: () => void;
  onSelectBankDetails: () => void;
  direction: 'forward' | 'backward';
}

export function AddRecipientView({
  onClose,
  onSelectBankDetails,
  direction
}: AddRecipientViewProps) {
  const springTransition = {
    type: "spring" as const,
    stiffness: 400,
    damping: 40,
    mass: 0.8
  };

  const slideVariants = {
    hiddenUp: {
      y: "100%",
      transition: springTransition
    },
    hiddenLeft: {
      x: "-100%",
      transition: springTransition
    },
    visible: {
      x: 0,
      y: 0,
      transition: springTransition
    },
    exitUp: {
      y: "100%",
      transition: springTransition
    },
    exitLeft: {
      x: "-100%",
      transition: springTransition
    }
  };

  const getInitialVariant = () => {
    return direction === 'forward' ? 'hiddenUp' : 'hiddenLeft';
  };

  const getExitVariant = () => {
    return direction === 'forward' ? 'exitUp' : 'exitLeft';
  };

  return (
    <motion.div
      key="add-recipient"
      className="absolute left-0 right-0 bottom-0 bg-wise-background-screen flex flex-col z-50"
      style={{ top: '44px', borderTopLeftRadius: '2.5rem', borderTopRightRadius: '2.5rem', zIndex: 100 }}
      variants={slideVariants}
      initial={getInitialVariant()}
      animate="visible"
      exit={getExitVariant()}
    >
      {/* Header */}
      <div className="px-4 py-4 flex justify-between items-center flex-shrink-0">
        <Button variant="neutral-grey" size="medium" iconOnly onClick={onClose}>
          <ArrowLeft className="h-6 w-6" />
        </Button>
        <Button variant="neutral-grey" size="medium" onClick={() => console.log('Upload clicked')}>
          <Camera className="h-5 w-5 mr-2" />
          Upload
        </Button>
      </div>

      {/* Title */}
      <div className="px-4 pt-2 pb-6">
        <h1 className="text-wise-content-primary font-semibold" style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.75rem', lineHeight: '1.75rem', letterSpacing: '-0.021em', textTransform: 'none' }}>
          Add a recipient
        </h1>
      </div>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto px-4">
        {/* Search on Wise */}
        <button
          className="w-full flex items-center gap-4 px-1 py-4 hover:bg-wise-background-neutral rounded-xl transition-colors"
          onClick={() => console.log('Search on Wise clicked')}
        >
          <div className="w-12 h-12 rounded-full bg-wise-interactive-accent flex items-center justify-center flex-shrink-0">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-wise-green-forest">
              <path d="M21 21L16.65 16.65M19 11C19 15.4183 15.4183 19 11 19C6.58172 19 3 15.4183 3 11C3 6.58172 6.58172 3 11 3C15.4183 3 19 6.58172 19 11Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="flex-1 text-left">
            <p className="text-base font-semibold text-wise-content-primary leading-[1.5] tracking-[-0.176px]">
              Search on Wise
            </p>
            <p className="text-sm text-wise-content-secondary leading-[1.55] tracking-[-0.084px]">
              Find by Wisetag, email, phone or business name
            </p>
            <div className="inline-flex items-center gap-1 mt-1 px-2 py-0.5 bg-wise-green-mint rounded-full">
              <svg width="12" height="12" viewBox="0 0 12 12" fill="none">
                <path d="M10 3L4.5 8.5L2 6" stroke="#163300" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span className="text-xs font-semibold text-wise-content-primary">Instant and convenient</span>
            </div>
          </div>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
            <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-wise-content-primary"/>
          </svg>
        </button>

        {/* Bank details */}
        <button
          className="w-full flex items-center gap-4 px-1 py-4 hover:bg-wise-background-neutral rounded-xl transition-colors"
          onClick={onSelectBankDetails}
        >
          <div className="w-12 h-12 rounded-full bg-wise-background-neutral flex items-center justify-center flex-shrink-0">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-wise-content-primary">
              <path d="M12 2L2 7L12 12L22 7L12 2Z" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 17L12 22L22 17" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
              <path d="M2 12L12 17L22 12" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="flex-1 text-left">
            <p className="text-base font-semibold text-wise-content-primary leading-[1.5] tracking-[-0.176px]">
              Bank details
            </p>
            <p className="text-sm text-wise-content-secondary leading-[1.55] tracking-[-0.084px]">
              Enter name, address, routing number, account type and number
            </p>
          </div>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
            <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-wise-content-primary"/>
          </svg>
        </button>

        {/* Upload screenshot or invoice */}
        <button
          className="w-full flex items-center gap-4 px-1 py-4 hover:bg-wise-background-neutral rounded-xl transition-colors"
          onClick={() => console.log('Upload screenshot clicked')}
        >
          <div className="w-12 h-12 rounded-full bg-wise-background-neutral flex items-center justify-center flex-shrink-0">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="text-wise-content-primary">
              <rect x="3" y="3" width="18" height="18" rx="2" stroke="currentColor" strokeWidth="2"/>
              <path d="M8.5 9.5C9.05228 9.5 9.5 9.05228 9.5 8.5C9.5 7.94772 9.05228 7.5 8.5 7.5C7.94772 7.5 7.5 7.94772 7.5 8.5C7.5 9.05228 7.94772 9.5 8.5 9.5Z" fill="currentColor"/>
              <path d="M21 15L16 10L5 21" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </div>
          <div className="flex-1 text-left">
            <p className="text-base font-semibold text-wise-content-primary leading-[1.5] tracking-[-0.176px]">
              Upload screenshot or invoice
            </p>
            <p className="text-sm text-wise-content-secondary leading-[1.55] tracking-[-0.084px]">
              We'll fill in their details from a screenshot, photo or PDF
            </p>
          </div>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
            <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-wise-content-primary"/>
          </svg>
        </button>

        {/* See all options button */}
        <div className="flex justify-center mt-6 mb-8">
          <button
            className="text-sm font-semibold text-wise-interactive-primary flex items-center gap-1"
            onClick={() => console.log('See all options clicked')}
          >
            See all options
            <svg width="16" height="16" viewBox="0 0 16 16" fill="none">
              <path d="M4 6L8 10L12 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
          </button>
        </div>
      </div>
    </motion.div>
  );
}
