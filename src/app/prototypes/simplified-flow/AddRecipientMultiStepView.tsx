'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Camera, Users, Briefcase, ChevronDown } from 'lucide-react';
import Button from '../../components/Button';

interface AddRecipientMultiStepViewProps {
  onClose: () => void;
  onSave: (recipientName: string) => void;
  fromCurrency?: string;
  toCurrency?: string;
}

type Step = 'add-recipient' | 'recipient-type' | 'recipient-details';

export function AddRecipientMultiStepView({
  onClose,
  onSave,
  fromCurrency = 'GBP',
  toCurrency = 'GBP',
}: AddRecipientMultiStepViewProps) {
  const [currentStep, setCurrentStep] = useState<Step>('add-recipient');
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');

  // Determine if this is a same currency transfer
  const isSameCurrency = fromCurrency === toCurrency;

  // Form state for step 3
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

  // Container animations (vertical slide in/out)
  const containerVariants = {
    hidden: {
      y: "100%",
      transition: springTransition
    },
    visible: {
      y: 0,
      transition: springTransition
    },
    exit: {
      y: "100%",
      transition: springTransition
    }
  };

  // Step content animations (horizontal slide between steps)
  const stepVariants = {
    enter: (direction: 'forward' | 'backward') => ({
      x: direction === 'forward' ? "100%" : "-100%",
      transition: springTransition
    }),
    center: {
      x: 0,
      transition: springTransition
    },
    exit: (direction: 'forward' | 'backward') => ({
      x: direction === 'forward' ? "-100%" : "100%",
      transition: springTransition
    })
  };

  const handleBack = () => {
    if (currentStep === 'recipient-details') {
      setDirection('backward');
      setCurrentStep('recipient-type');
    } else if (currentStep === 'recipient-type') {
      setDirection('backward');
      setCurrentStep('add-recipient');
    } else {
      onClose();
    }
  };

  const handleSelectBankDetails = () => {
    setDirection('forward');
    setCurrentStep('recipient-type');
  };

  const handleSelectSomeoneElse = () => {
    setDirection('forward');
    setCurrentStep('recipient-details');
  };

  const isFormComplete = fullName.trim() !== '' && sortCode.trim() !== '' && accountNumber.trim() !== '';

  return (
    <motion.div
      className="absolute left-0 right-0 bottom-0 bg-wise-background-screen flex flex-col z-50"
      style={{ top: '44px', borderTopLeftRadius: '2.5rem', borderTopRightRadius: '2.5rem', zIndex: 100 }}
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
    >
      {/* Header */}
      <div className="px-4 py-4 flex justify-between items-center flex-shrink-0 relative z-10">
        <Button variant="neutral-grey" size="medium" iconOnly onClick={handleBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
        {currentStep === 'add-recipient' && (
          <Button variant="neutral-grey" size="medium" onClick={() => console.log('Upload clicked')}>
            <Camera className="h-5 w-5 mr-2" />
            Upload
          </Button>
        )}
      </div>

      {/* Step content container with overflow hidden for horizontal sliding */}
      <div className="flex-1 overflow-hidden flex flex-col">
        <AnimatePresence mode="wait" initial={false} custom={direction}>
          {/* Step 1: Add a recipient */}
          {currentStep === 'add-recipient' && (
            <motion.div
              key="add-recipient"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="absolute inset-0 flex flex-col"
              style={{ paddingTop: '72px' }}
            >
              {/* Title */}
              <div className="px-4 pt-2 pb-6 flex-shrink-0">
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
                  onClick={handleSelectBankDetails}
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
              </div>
            </motion.div>
          )}

          {/* Step 2: Who's your recipient? */}
          {currentStep === 'recipient-type' && (
            <motion.div
              key="recipient-type"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="absolute inset-0 flex flex-col"
              style={{ paddingTop: '72px' }}
            >
              {/* Title */}
              <div className="px-4 pt-2 pb-6 flex-shrink-0">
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
                  onClick={handleSelectSomeoneElse}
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
          )}

          {/* Step 3: Enter account details */}
          {currentStep === 'recipient-details' && (
            <motion.div
              key="recipient-details"
              custom={direction}
              variants={stepVariants}
              initial="enter"
              animate="center"
              exit="exit"
              className="absolute inset-0 flex flex-col"
              style={{ paddingTop: '72px' }}
            >
              {/* Title */}
              <div className="px-4 pt-2 pb-6 flex-shrink-0">
                <h1 className="text-wise-content-primary font-semibold" style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.75rem', lineHeight: '1.75rem', letterSpacing: '-0.021em', textTransform: 'none' }}>
                  Enter account details
                </h1>
              </div>

              {/* Content - Scrollable */}
              <div className="flex-1 overflow-y-auto px-4 pb-6">
                {/* Email */}
                <div className="mb-6">
                  <label className="text-sm font-semibold text-wise-content-secondary mb-2 block">
                    Email (Optional)
                  </label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder=""
                    onClick={() => {
                      if (email === '') {
                        setEmail(isSameCurrency ? 'joanne.smith@email.com' : 'nick.wilson@email.com');
                      }
                    }}
                    className="w-full px-4 py-3 border border-wise-border-secondary rounded-lg focus:outline-none focus:border-wise-interactive-control"
                  />
                </div>

                {/* Full name */}
                <div className="mb-6">
                  <label className="text-sm font-semibold text-wise-content-secondary mb-2 block">
                    Full name
                  </label>
                  <input
                    type="text"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    placeholder=""
                    onClick={() => {
                      if (fullName === '') {
                        setFullName(isSameCurrency ? 'Joanne Smith' : 'Nick Wilson');
                      }
                    }}
                    className="w-full px-4 py-3 border border-wise-border-secondary rounded-lg focus:outline-none focus:border-wise-interactive-control"
                  />
                </div>

                {/* Bank type */}
                <div className="mb-6">
                  <label className="text-sm font-semibold text-wise-content-secondary mb-2 block">
                    Type of bank account
                  </label>
                  <button
                    onClick={() => console.log('Bank type clicked')}
                    className="w-full px-4 py-3 border border-wise-border-secondary rounded-lg flex items-center justify-between text-left"
                  >
                    <span className="text-wise-content-primary">{bankType}</span>
                    <ChevronDown className="h-5 w-5 text-wise-content-tertiary" />
                  </button>
                </div>

                {/* Sort code */}
                <div className="mb-6">
                  <label className="text-sm font-semibold text-wise-content-secondary mb-2 block">
                    Sort code
                  </label>
                  <input
                    type="text"
                    value={sortCode}
                    onChange={(e) => setSortCode(e.target.value)}
                    placeholder=""
                    onClick={() => {
                      if (sortCode === '') {
                        setSortCode(isSameCurrency ? '20-05-12' : '60-83-71');
                      }
                    }}
                    className="w-full px-4 py-3 border border-wise-border-secondary rounded-lg focus:outline-none focus:border-wise-interactive-control"
                  />
                </div>

                {/* Account number */}
                <div className="mb-6">
                  <label className="text-sm font-semibold text-wise-content-secondary mb-2 block">
                    Account number
                  </label>
                  <input
                    type="text"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    placeholder=""
                    onClick={() => {
                      if (accountNumber === '') {
                        setAccountNumber(isSameCurrency ? '78901234' : '45678901');
                      }
                    }}
                    className="w-full px-4 py-3 border border-wise-border-secondary rounded-lg focus:outline-none focus:border-wise-interactive-control"
                  />
                </div>
              </div>

              {/* Save Button - Fixed at bottom */}
              <div className="px-4 pb-6 flex-shrink-0">
                <Button
                  variant="primary"
                  size="large"
                  onClick={() => onSave(fullName)}
                  className="w-full"
                  disabled={!isFormComplete}
                >
                  Save account details
                </Button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
