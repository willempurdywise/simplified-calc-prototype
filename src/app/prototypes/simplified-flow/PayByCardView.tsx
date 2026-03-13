'use client';

import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import Button from '../../components/Button';

interface PayByCardViewProps {
  onBack: () => void;
  onPay: () => void;
  totalAmount: string;
  direction: 'forward' | 'backward';
}

export function PayByCardView({
  onBack,
  onPay,
  totalAmount,
  direction
}: PayByCardViewProps) {
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [saveCard, setSaveCard] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [showLoadingCoin, setShowLoadingCoin] = useState(false);

  const springTransition = {
    type: "spring" as const,
    stiffness: 400,
    damping: 40,
    mass: 0.8
  };

  const slideVariants = {
    enter: (direction: 'forward' | 'backward') => ({
      y: direction === 'forward' ? "100%" : "-100%",
      transition: springTransition
    }),
    center: {
      y: 0,
      transition: springTransition
    },
    exit: (direction: 'forward' | 'backward') => ({
      y: direction === 'forward' ? "-100%" : "100%",
      transition: springTransition
    })
  };

  const isFormComplete = cardNumber.trim() !== '' && expiry.trim() !== '' && cvc.trim() !== '';

  const handlePay = () => {
    if (isFormComplete && !isProcessing) {
      setIsProcessing(true);
      setShowLoadingCoin(true);

      // Wait 3.5 seconds before navigating to success (adjusted for better GIF loop timing)
      setTimeout(() => {
        onPay();
      }, 3500);
    }
  };

  return (
    <motion.div
      key="pay-by-card"
      custom={direction}
      className="absolute left-0 right-0 bottom-0 bg-wise-background-screen flex flex-col z-50"
      style={{ top: '44px', borderTopLeftRadius: '2.5rem', borderTopRightRadius: '2.5rem', zIndex: 100 }}
      variants={slideVariants}
      initial="enter"
      animate="center"
      exit="exit"
    >
      {/* Loading coin overlay */}
      {showLoadingCoin && (
        <div className="absolute inset-0 bg-wise-background-screen flex items-center justify-center z-50" style={{ borderTopLeftRadius: '2.5rem', borderTopRightRadius: '2.5rem' }}>
          <Image src="/icons/loading-coin.gif" alt="Loading" width={72} height={72} unoptimized />
        </div>
      )}

      {/* Header */}
      <div className="px-4 py-4 flex justify-start items-center flex-shrink-0 relative z-10">
        <Button variant="neutral-grey" size="medium" iconOnly onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>
      </div>

      {/* Title */}
      <div className="px-4 pt-6 pb-2 flex-shrink-0">
        <h1 className="text-wise-content-primary font-semibold" style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.875rem', lineHeight: '1.75rem', letterSpacing: '-0.021em', textTransform: 'none' }}>
          Pay by card
        </h1>
      </div>

      {/* Subtitle */}
      <div className="px-4 pb-8 flex-shrink-0">
        <p className="text-sm font-medium text-wise-content-secondary leading-[1.4] tracking-[-0.084px]">
          We accept Visa, Mastercard and Maestro.
        </p>
      </div>

      {/* Content - Scrollable */}
      <div className="flex-1 overflow-y-auto px-4 pb-4">
        {/* Card number */}
        <div className="mb-4">
          <label className="block text-sm font-semibold text-wise-content-primary mb-2">
            Card number <span className="font-normal text-wise-content-secondary">(Optional)</span>
          </label>
          <input
            type="text"
            value={cardNumber}
            onClick={() => {
              if (cardNumber === '') {
                setCardNumber('4242 4242 4242 4242');
              }
            }}
            onChange={(e) => setCardNumber(e.target.value)}
            className="w-full px-4 py-3 bg-wise-background-screen border border-wise-border-neutral rounded-lg text-wise-content-primary text-base focus:outline-none focus:border-wise-interactive-primary cursor-pointer"
            placeholder=""
          />
        </div>

        {/* Expiry and CVC */}
        <div className="flex gap-4 mb-4">
          {/* Expiry */}
          <div className="flex-1">
            <label className="block text-sm font-semibold text-wise-content-primary mb-2">
              Expiry (MM/YY)
            </label>
            <input
              type="text"
              value={expiry}
              onClick={() => {
                if (expiry === '') {
                  setExpiry('12/25');
                }
              }}
              onChange={(e) => setExpiry(e.target.value)}
              className="w-full px-4 py-3 bg-wise-background-screen border border-wise-border-neutral rounded-lg text-wise-content-primary text-base focus:outline-none focus:border-wise-interactive-primary cursor-pointer"
              placeholder=""
            />
          </div>

          {/* CVC */}
          <div className="flex-1">
            <label className="block text-sm font-semibold text-wise-content-primary mb-2">
              CVC
            </label>
            <input
              type="text"
              value={cvc}
              onClick={() => {
                if (cvc === '') {
                  setCvc('123');
                }
              }}
              onChange={(e) => setCvc(e.target.value)}
              className="w-full px-4 py-3 bg-wise-background-screen border border-wise-border-neutral rounded-lg text-wise-content-primary text-base focus:outline-none focus:border-wise-interactive-primary cursor-pointer"
              placeholder=""
            />
          </div>
        </div>

        {/* Save card toggle */}
        <div className="flex items-center justify-between py-4">
          <span className="text-base font-semibold text-wise-content-primary">
            Save this card for future payments
          </span>
          <button
            onClick={() => setSaveCard(!saveCard)}
            className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors pr-0.5 ${
              saveCard ? 'bg-wise-interactive-primary' : 'bg-wise-background-neutral'
            }`}
          >
            <span
              className={`inline-block h-5 w-5 transform rounded-full bg-white transition-transform ${
                saveCard ? 'translate-x-[22px]' : 'translate-x-0.5'
              }`}
            />
          </button>
        </div>
      </div>

      {/* Pay button - Fixed at bottom */}
      <div className="px-4 pb-8 pt-4 flex-shrink-0">
        <Button
          variant={isFormComplete ? "primary" : "disabled"}
          size="large"
          onClick={handlePay}
          className="w-full"
          disabled={!isFormComplete || isProcessing}
          isLoading={isProcessing}
        >
          Pay {totalAmount}
        </Button>
      </div>
    </motion.div>
  );
}
