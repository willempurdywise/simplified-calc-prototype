'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Camera, ChevronDown } from 'lucide-react';
import Button from '../../components/Button';

interface RecipientDetailsViewProps {
  onBack: () => void;
  onSave: () => void;
  direction: 'forward' | 'backward';
}

export function RecipientDetailsView({
  onBack,
  onSave,
  direction
}: RecipientDetailsViewProps) {
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [sortCode, setSortCode] = useState('');
  const [accountNumber, setAccountNumber] = useState('');
  const [bankType, setBankType] = useState('Local bank account');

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
    hiddenDown: {
      y: "100%",
      transition: springTransition
    },
    visible: {
      x: 0,
      y: 0,
      transition: springTransition
    },
    exitRight: {
      x: "100%",
      transition: springTransition
    },
    exitLeft: {
      x: "-100%",
      transition: springTransition
    },
    exitDown: {
      y: "100%",
      transition: springTransition
    }
  };

  const getInitialVariant = () => {
    return direction === 'forward' ? 'hiddenRight' : 'hiddenLeft';
  };

  const getExitVariant = () => {
    return direction === 'forward' ? 'exitDown' : 'exitLeft';
  };

  const isFormComplete = fullName.trim() !== '' && sortCode.trim() !== '' && accountNumber.trim() !== '';

  const handleEmailClick = () => {
    setEmail('john.doe@email.com');
  };

  const handleFullNameClick = () => {
    setFullName('John Doe');
  };

  const handleSortCodeClick = () => {
    setSortCode('40-03-07');
  };

  const handleAccountNumberClick = () => {
    setAccountNumber('34852935');
  };

  return (
    <motion.div
      key="recipient-details"
      className="absolute left-0 right-0 bottom-0 bg-wise-background-screen flex flex-col z-50"
      style={{ top: '44px', borderTopLeftRadius: '2.5rem', borderTopRightRadius: '2.5rem', zIndex: 102 }}
      variants={slideVariants}
      initial={getInitialVariant()}
      animate="visible"
      exit={getExitVariant()}
    >
      {/* Header */}
      <div className="px-4 py-4 flex justify-between items-center flex-shrink-0">
        <Button variant="neutral-grey" size="medium" iconOnly onClick={onBack}>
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
          Enter their account details
        </h1>
      </div>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {/* Email field */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-wise-content-primary mb-2">
            Their email <span className="font-normal text-wise-content-secondary">(Optional)</span>
          </label>
          <input
            type="text"
            value={email}
            onClick={handleEmailClick}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-4 py-3 bg-wise-background-screen border-2 border-wise-border-neutral rounded-lg text-wise-content-primary text-base focus:outline-none focus:border-wise-interactive-primary cursor-pointer"
            placeholder=""
          />
        </div>

        {/* Bank details dropdown */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-wise-content-primary mb-2">
            Recipient's bank details
          </label>
          <button className="w-full px-4 py-3 bg-wise-background-screen border-2 border-wise-border-neutral rounded-lg text-wise-content-primary text-base flex items-center justify-between">
            <div className="flex items-center gap-2">
              <svg width="20" height="20" viewBox="0 0 20 20" fill="none" className="text-wise-content-primary">
                <path d="M10 2L2 6L10 10L18 6L10 2Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 14L10 18L18 14" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M2 10L10 14L18 10" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              <span>{bankType}</span>
            </div>
            <ChevronDown className="h-5 w-5 text-wise-content-primary" />
          </button>
        </div>

        {/* Full name field */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-wise-content-primary mb-2">
            Full name of the account holder
          </label>
          <input
            type="text"
            value={fullName}
            onClick={handleFullNameClick}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-4 py-3 bg-wise-background-screen border-2 border-wise-border-neutral rounded-lg text-wise-content-primary text-base focus:outline-none focus:border-wise-interactive-primary cursor-pointer"
            placeholder=""
          />
        </div>

        {/* Sort code field */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-wise-content-primary mb-2">
            UK sort code
          </label>
          <input
            type="text"
            value={sortCode}
            onClick={handleSortCodeClick}
            onChange={(e) => setSortCode(e.target.value)}
            className="w-full px-4 py-3 bg-wise-background-screen border-2 border-wise-border-neutral rounded-lg text-wise-content-primary text-base focus:outline-none focus:border-wise-interactive-primary cursor-pointer"
            placeholder=""
          />
        </div>

        {/* Account number field */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-wise-content-primary mb-2">
            Account number
          </label>
          <input
            type="text"
            value={accountNumber}
            onClick={handleAccountNumberClick}
            onChange={(e) => setAccountNumber(e.target.value)}
            className="w-full px-4 py-3 bg-wise-background-screen border-2 border-wise-border-neutral rounded-lg text-wise-content-primary text-base focus:outline-none focus:border-wise-interactive-primary cursor-pointer"
            placeholder=""
          />
        </div>
      </div>

      {/* Save button - Fixed at bottom */}
      <div className="px-4 pb-8 pt-4 flex-shrink-0">
        <Button
          variant={isFormComplete ? "primary" : "disabled"}
          size="large"
          onClick={isFormComplete ? onSave : undefined}
          className="w-full"
          disabled={!isFormComplete}
        >
          Save account details
        </Button>
      </div>
    </motion.div>
  );
}
