'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Users, Briefcase } from 'lucide-react';
import Button from '../../components/Button';

interface RecipientTypeViewProps {
  onBack: () => void;
  onSelectSomeoneElse: () => void;
  direction: 'forward' | 'backward';
}

export function RecipientTypeView({
  onBack,
  onSelectSomeoneElse,
  direction
}: RecipientTypeViewProps) {
  const springTransition = {
    type: "spring" as const,
    stiffness: 400,
    damping: 40,
    mass: 0.8
  };

  const slideVariants = {
    hiddenRight: {
      x: "100%",
      transition: springTransition
    },
    hiddenLeft: {
      x: "-100%",
      transition: springTransition
    },
    visible: {
      x: 0,
      transition: springTransition
    },
    exitRight: {
      x: "100%",
      transition: springTransition
    },
    exitLeft: {
      x: "-100%",
      transition: springTransition
    }
  };

  const getInitialVariant = () => {
    return direction === 'forward' ? 'hiddenRight' : 'hiddenLeft';
  };

  const getExitVariant = () => {
    return direction === 'forward' ? 'exitRight' : 'exitLeft';
  };

  return (
    <motion.div
      key="recipient-type"
      className="absolute left-0 right-0 bottom-0 bg-wise-background-screen flex flex-col z-50"
      style={{ top: '44px', borderTopLeftRadius: '2.5rem', borderTopRightRadius: '2.5rem', zIndex: 101 }}
      variants={slideVariants}
      initial={getInitialVariant()}
      animate="visible"
      exit={getExitVariant()}
    >
      {/* Header */}
      <div className="px-4 py-4 flex justify-start items-center flex-shrink-0">
        <Button variant="neutral-grey" size="medium" iconOnly onClick={onBack}>
          <ArrowLeft className="h-6 w-6" />
        </Button>
      </div>

      {/* Title */}
      <div className="px-4 pt-2 pb-6">
        <h1 className="text-wise-content-primary font-semibold" style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.75rem', lineHeight: '1.75rem', letterSpacing: '-0.021em', textTransform: 'none' }}>
          Who's your recipient?
        </h1>
      </div>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto px-4">
        {/* Myself */}
        <button
          className="w-full flex items-center gap-4 px-1 py-4 hover:bg-wise-background-neutral rounded-xl transition-colors"
          onClick={() => console.log('Myself clicked')}
        >
          <div className="w-12 h-12 rounded-full bg-wise-background-neutral flex items-center justify-center flex-shrink-0">
            <span className="text-base font-semibold text-wise-content-primary">AR</span>
          </div>
          <div className="flex-1 text-left">
            <p className="text-base font-semibold text-wise-content-primary leading-[1.5] tracking-[-0.176px]">
              Myself
            </p>
          </div>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
            <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-wise-content-primary"/>
          </svg>
        </button>

        {/* Someone else */}
        <button
          className="w-full flex items-center gap-4 px-1 py-4 hover:bg-wise-background-neutral rounded-xl transition-colors"
          onClick={onSelectSomeoneElse}
        >
          <div className="w-12 h-12 rounded-full bg-wise-background-neutral flex items-center justify-center flex-shrink-0">
            <Users className="h-6 w-6 text-wise-content-primary" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-base font-semibold text-wise-content-primary leading-[1.5] tracking-[-0.176px]">
              Someone else
            </p>
          </div>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
            <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-wise-content-primary"/>
          </svg>
        </button>

        {/* Business or Charity */}
        <button
          className="w-full flex items-center gap-4 px-1 py-4 hover:bg-wise-background-neutral rounded-xl transition-colors"
          onClick={() => console.log('Business or Charity clicked')}
        >
          <div className="w-12 h-12 rounded-full bg-wise-background-neutral flex items-center justify-center flex-shrink-0">
            <Briefcase className="h-6 w-6 text-wise-content-primary" />
          </div>
          <div className="flex-1 text-left">
            <p className="text-base font-semibold text-wise-content-primary leading-[1.5] tracking-[-0.176px]">
              Business or Charity
            </p>
          </div>
          <svg width="24" height="24" viewBox="0 0 24 24" fill="none" className="flex-shrink-0">
            <path d="M9 18L15 12L9 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-wise-content-primary"/>
          </svg>
        </button>
      </div>
    </motion.div>
  );
}
