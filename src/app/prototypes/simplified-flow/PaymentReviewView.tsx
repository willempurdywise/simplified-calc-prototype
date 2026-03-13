'use client';

import React from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, ChevronRight } from 'lucide-react';
import Image from 'next/image';
import Button from '../../components/Button';
import { RecipientProfile } from '@/app/utils/recipientData';

interface PaymentReviewViewProps {
  recipient: RecipientProfile | null;
  fromAmount: string;
  toAmount: string;
  fromCurrency: string;
  toCurrency: string;
  paymentMethodName: string;
  totalFees: string;
  exchangeRate: string;
  direction: 'forward' | 'backward';
  onBack: () => void;
  onConfirm: () => void;
  isConfirming?: boolean;
  hidePayingWith?: boolean;
  confirmButtonText?: string;
}

export function PaymentReviewView({
  recipient,
  fromAmount,
  toAmount,
  fromCurrency,
  toCurrency,
  paymentMethodName,
  totalFees,
  exchangeRate,
  direction,
  onBack,
  onConfirm,
  isConfirming = false,
  hidePayingWith = false,
  confirmButtonText = 'Send now'
}: PaymentReviewViewProps) {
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

  const getFlagPath = (currency: string): string => {
    switch (currency) {
      case 'USD':
        return '/flags/United States.svg';
      case 'GBP':
        return '/flags/United Kingdom.svg';
      case 'EUR':
        return '/flags/Euro.svg';
      case 'SGD':
        return '/flags/Singapore.svg';
      default:
        return '/flags/United States.svg';
    }
  };

  const getCurrencyName = (currency: string): string => {
    switch (currency) {
      case 'USD':
        return 'US Dollars';
      case 'GBP':
        return 'British Pounds';
      case 'EUR':
        return 'Euros';
      case 'SGD':
        return 'Singapore Dollars';
      default:
        return currency;
    }
  };

  const formatAmount = (amount: string): string => {
    const num = parseFloat(amount);
    return new Intl.NumberFormat('en-US', {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    }).format(num);
  };

  // Calculate total you pay (amount + fees)
  const totalYouPay = parseFloat(fromAmount) + parseFloat(totalFees);

  const recipientName = recipient?.name || 'Recipient';
  const recipientBankName = recipient?.bankName || recipient?.handle || 'Bank account';
  const recipientAccountNumber = recipient?.accountNumber ? `••  ${recipient.accountNumber.slice(-4)}` : '';

  return (
    <motion.div
      key="payment-review"
      className="h-full bg-wise-background-screen flex flex-col"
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

      {/* Content */}
      <div className="flex-1 overflow-y-auto px-4">
        {/* Avatar and Amount Section */}
        <div className="flex flex-col items-center gap-4 mb-8 mt-4">
          {/* Avatar with currency badge */}
          <div className="relative">
            <div className="w-[88px] h-[88px] rounded-full overflow-hidden border-2 border-gray-200 bg-wise-background-neutral">
              {recipient?.avatar ? (
                <Image
                  src={recipient.avatar}
                  alt={recipientName}
                  width={88}
                  height={88}
                  className="object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center bg-wise-background-neutral">
                  <span className="text-2xl font-bold text-wise-content-primary">
                    {recipient?.initials || recipientName.substring(0, 2).toUpperCase()}
                  </span>
                </div>
              )}
            </div>
            {/* Currency flag badge */}
            <div className="absolute bottom-0 right-0 w-[24px] h-[24px] rounded-full overflow-hidden border-2 border-white bg-white">
              <Image
                src={getFlagPath(toCurrency)}
                alt={toCurrency}
                width={24}
                height={24}
                className="object-cover"
              />
            </div>
          </div>

          {/* Recipient name and amount */}
          <div className="flex flex-col items-center gap-2 text-center">
            <p className="text-base font-semibold text-wise-content-primary leading-[1.5] tracking-[-0.176px]">
              {recipientName} gets
            </p>
            <h2 className="font-wise font-extrabold text-[52px] text-wise-green-forest leading-[0.9]">
              {formatAmount(toAmount)}
            </h2>
            <p className="text-sm text-wise-content-primary leading-[1.55] tracking-[-0.084px]">
              {getCurrencyName(toCurrency)}
            </p>
          </div>
        </div>

        {/* Breakdown Section */}
        <div className="flex flex-col gap-4 mb-8">
          {/* Sending to */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-wise-content-secondary leading-[1.55] tracking-[-0.084px]">
              Sending to
            </p>
            <div className="flex items-center gap-1">
              <p className="text-sm font-semibold text-wise-interactive-primary leading-[1.55] tracking-[-0.084px]">
                {recipientBankName} {recipientAccountNumber}
              </p>
              <ChevronRight className="h-4 w-4 text-wise-interactive-primary" />
            </div>
          </div>

          {/* Divider */}
          <div className="h-[1px] bg-wise-border-neutral" />

          {/* You pay */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-wise-content-secondary leading-[1.55] tracking-[-0.084px]">
              You pay
            </p>
            <p className="text-sm font-semibold text-wise-content-primary leading-[1.55] tracking-[-0.084px]">
              {formatAmount(totalYouPay.toString())} {fromCurrency}
            </p>
          </div>

          {/* Total fees */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-wise-content-secondary leading-[1.55] tracking-[-0.084px]">
              Total fees (included)
            </p>
            <p className="text-sm font-semibold text-wise-content-primary leading-[1.55] tracking-[-0.084px]">
              {totalFees} {fromCurrency}
            </p>
          </div>

          {/* Exchange rate */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-wise-content-secondary leading-[1.55] tracking-[-0.084px]">
              Exchange rate
            </p>
            <p className="text-sm font-semibold text-wise-content-primary leading-[1.55] tracking-[-0.084px]">
              {exchangeRate}
            </p>
          </div>

          {/* Paying with */}
          {!hidePayingWith && (
            <div className="flex items-center justify-between">
              <p className="text-sm text-wise-content-secondary leading-[1.55] tracking-[-0.084px]">
                Paying with
              </p>
              <p className="text-sm font-semibold text-wise-content-primary leading-[1.55] tracking-[-0.084px]">
                {paymentMethodName} / {fromCurrency}
              </p>
            </div>
          )}

          {/* Divider */}
          <div className="h-[1px] bg-wise-border-neutral" />

          {/* Arrives */}
          <div className="flex items-center justify-between">
            <p className="text-sm text-wise-content-secondary leading-[1.55] tracking-[-0.084px]">
              Arrives
            </p>
            <p className="text-sm font-semibold text-wise-content-primary leading-[1.55] tracking-[-0.084px]">
              in seconds
            </p>
          </div>
        </div>
      </div>

      {/* Send now button */}
      <div className="px-4 pb-8 pt-4 flex-shrink-0">
        <Button
          variant="primary"
          size="large"
          onClick={onConfirm}
          disabled={isConfirming}
          className="w-full"
        >
          <div className="flex items-center justify-center min-h-[28px]">
            {isConfirming ? (
              <svg className="animate-spin h-5 w-5" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              confirmButtonText
            )}
          </div>
        </Button>
      </div>
    </motion.div>
  );
}
