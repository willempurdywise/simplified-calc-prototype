import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { ArrowLeft, Lock } from 'lucide-react';
import Button from '@/app/components/Button';
import { RecipientProfile } from '@/app/utils/recipientData';
import Image from 'next/image';
import { createQuote, WiseQuote } from '@/app/utils/wiseApiService';

interface CalculatorViewProps {
  recipient: RecipientProfile | null;
  fromAmount: string;
  toAmount: string;
  fromCurrency: string;
  toCurrency: string;
  onFromAmountChange: (value: string) => void;
  onToAmountChange: (value: string) => void;
  onFromCurrencyChange: (currency: string) => void;
  onToCurrencyChange: (currency: string) => void;
  onContinue: (quote: WiseQuote | null) => void;
  onBack: () => void;
}

export function CalculatorView({
  recipient,
  fromAmount,
  toAmount,
  fromCurrency,
  toCurrency,
  onFromAmountChange,
  onToAmountChange,
  onContinue,
  onBack,
}: CalculatorViewProps) {
  const [focusedInput, setFocusedInput] = useState<'from' | 'to'>('from');
  const [quote, setQuote] = useState<WiseQuote | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const exchangeRate = quote?.rate || 1.3568;

  // Fetch initial quote for exchange rate on mount and when currencies change
  useEffect(() => {
    const fetchInitialQuote = async () => {
      console.log('Fetching initial quote for', fromCurrency, 'to', toCurrency);
      const newQuote = await createQuote(fromCurrency, toCurrency, 100);
      if (newQuote) {
        console.log('Quote received:', newQuote);
        setQuote(newQuote);
      }
    };

    fetchInitialQuote();
  }, [fromCurrency, toCurrency]);

  // Fetch quote from Wise API when amount changes
  useEffect(() => {
    const fetchQuote = async () => {
      const numAmount = parseFloat(fromAmount) || 0;

      if (numAmount === 0) {
        onToAmountChange('0');
        return;
      }

      if (numAmount < 1) {
        return; // Don't fetch for very small amounts
      }

      setIsLoadingQuote(true);
      const newQuote = await createQuote(fromCurrency, toCurrency, numAmount);

      if (newQuote) {
        setQuote(newQuote);
        onToAmountChange(newQuote.targetAmount.toString());
      }

      setIsLoadingQuote(false);
    };

    // Debounce API calls
    const timeoutId = setTimeout(() => {
      if (focusedInput === 'from') {
        fetchQuote();
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [fromAmount, fromCurrency, toCurrency, focusedInput, onToAmountChange]);

  // Update from amount when to amount changes
  useEffect(() => {
    if (focusedInput === 'to') {
      const numAmount = parseFloat(toAmount) || 0;
      if (numAmount === 0) {
        onFromAmountChange('0');
      } else {
        onFromAmountChange((numAmount / exchangeRate).toFixed(2));
      }
    }
  }, [toAmount, focusedInput, exchangeRate, onFromAmountChange]);

  const handleNumberInput = (num: string) => {
    if (focusedInput === 'from') {
      const newValue = fromAmount === '0' ? num : fromAmount + num;
      const decimalPart = newValue.split('.')[1];
      if (!decimalPart || decimalPart.length <= 2) {
        onFromAmountChange(newValue);
      }
    } else {
      const newValue = toAmount === '0' ? num : toAmount + num;
      const decimalPart = newValue.split('.')[1];
      if (!decimalPart || decimalPart.length <= 2) {
        onToAmountChange(newValue);
      }
    }
  };

  const handleDecimal = () => {
    if (focusedInput === 'from' && !fromAmount.includes('.')) {
      onFromAmountChange(fromAmount + '.');
    } else if (focusedInput === 'to' && !toAmount.includes('.')) {
      onToAmountChange(toAmount + '.');
    }
  };

  const handleBackspace = () => {
    if (focusedInput === 'from') {
      const newValue = fromAmount.slice(0, -1);
      onFromAmountChange(newValue || '0');
    } else {
      const newValue = toAmount.slice(0, -1);
      onToAmountChange(newValue || '0');
    }
  };

  const hasValidAmount = parseFloat(fromAmount || '0') > 0;

  // Format number with commas for display
  const formatNumberWithCommas = (value: string): string => {
    // Handle decimal points
    const parts = value.split('.');
    const integerPart = parts[0];
    const decimalPart = parts[1];

    // Add commas to integer part
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');

    // Return with decimal if present
    return decimalPart !== undefined ? `${formattedInteger}.${decimalPart}` : formattedInteger;
  };

  // Dynamic font size based on character count (including commas)
  const getActiveFontSize = (value: string) => {
    const length = value.length;
    if (length <= 6) return '4rem';
    if (length <= 8) return '3rem';
    if (length <= 10) return '2.5rem';
    return '2rem';
  };

  const getInactiveFontSize = (value: string) => {
    const length = value.length;
    if (length <= 6) return '2.5rem';
    if (length <= 8) return '2rem';
    if (length <= 10) return '1.75rem';
    return '1.5rem';
  };

  const getCursorHeight = (value: string, isActive: boolean) => {
    const length = value.length;
    if (!isActive) return '2rem';
    if (length <= 6) return '3.5rem';
    if (length <= 8) return '2.5rem';
    if (length <= 10) return '2rem';
    return '1.75rem';
  };

  return (
    <div className="h-full bg-wise-background-screen flex flex-col">
      <style jsx>{`
        @keyframes blink {
          0%, 49% {
            opacity: 1;
          }
          50%, 100% {
            opacity: 0;
          }
        }
      `}</style>
      {/* Header */}
      <div className="px-4 py-4 flex justify-between items-center">
        <Button variant="neutral-grey" size="medium" iconOnly onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <div className="flex items-center gap-2 bg-wise-background-neutral px-4 py-2 rounded-full">
          <Lock className="h-4 w-4 text-wise-content-tertiary" />
          <span className="text-sm font-medium text-wise-content-primary">
            1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}
          </span>
        </div>
      </div>

      {/* Calculator Content */}
      <div className="flex-1 flex flex-col px-4 py-4">
        {/* You send */}
        <div className="mb-4">
          <label className="text-sm text-wise-content-tertiary mb-2 block">You send exactly</label>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-3 py-2 bg-wise-interactive-neutral-grey-mid rounded-full flex-shrink-0">
              <div className="w-6 h-6 rounded-full overflow-hidden">
                <Image
                  src={`/flags/${fromCurrency === 'GBP' ? 'United Kingdom' : 'United States'}.svg`}
                  alt={fromCurrency}
                  width={24}
                  height={24}
                />
              </div>
              <span className="font-semibold text-wise-content-primary">{fromCurrency}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              onClick={() => setFocusedInput('from')}
              className="flex-1 text-right font-bold text-wise-green-forest font-wise leading-tight transition-all duration-200 flex items-center justify-end gap-1"
              style={{
                fontSize: focusedInput === 'from' ? getActiveFontSize(fromAmount) : getInactiveFontSize(fromAmount),
              }}
            >
              <motion.span
                key={fromAmount}
                initial={{ opacity: 0.92 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              >
                {formatNumberWithCommas(fromAmount || '0')}
              </motion.span>
              {focusedInput === 'from' && (
                <span
                  className="inline-block bg-wise-green-forest"
                  style={{
                    width: '1px',
                    height: getCursorHeight(fromAmount, focusedInput === 'from'),
                    animation: 'blink 1s infinite'
                  }}
                />
              )}
            </button>
          </div>
        </div>

        {/* Recipient gets */}
        <div className="mb-6">
          <label className="text-sm text-wise-content-secondary mb-2 block">
            {recipient?.name || 'Recipient'} gets
          </label>
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-2 px-3 py-2 bg-wise-interactive-neutral-grey-mid rounded-full flex-shrink-0">
              <div className="w-6 h-6 rounded-full overflow-hidden">
                <Image
                  src={`/flags/${toCurrency === 'USD' ? 'United States' : 'United Kingdom'}.svg`}
                  alt={toCurrency}
                  width={24}
                  height={24}
                />
              </div>
              <span className="font-semibold text-wise-content-primary">{toCurrency}</span>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
            <button
              onClick={() => setFocusedInput('to')}
              className="flex-1 text-right font-bold text-wise-content-secondary font-wise leading-tight transition-all duration-200 flex items-center justify-end gap-1"
              style={{
                fontSize: focusedInput === 'to' ? getActiveFontSize(toAmount) : getInactiveFontSize(toAmount),
              }}
            >
              <motion.span
                key={toAmount}
                initial={{ opacity: 0.92 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              >
                {formatNumberWithCommas(toAmount || '0')}
              </motion.span>
              {focusedInput === 'to' && (
                <span
                  className="inline-block bg-wise-content-secondary"
                  style={{
                    width: '1px',
                    height: getCursorHeight(toAmount, focusedInput === 'to'),
                    animation: 'blink 1s infinite'
                  }}
                />
              )}
            </button>
          </div>
        </div>

        {/* Spacer */}
        <div className="flex-1" />

        {/* Number Pad */}
        <div className="grid grid-cols-3 gap-2 mb-4">
          {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
            <button
              key={num}
              onClick={() => handleNumberInput(num)}
              className="h-16 bg-wise-background-elevated rounded-2xl flex flex-col items-center justify-center text-wise-content-primary font-semibold text-2xl hover:bg-wise-background-neutral transition-colors"
            >
              <span>{num}</span>
              {num === '2' && <span className="text-xs text-wise-content-tertiary font-normal">ABC</span>}
              {num === '3' && <span className="text-xs text-wise-content-tertiary font-normal">DEF</span>}
              {num === '4' && <span className="text-xs text-wise-content-tertiary font-normal">GHI</span>}
              {num === '5' && <span className="text-xs text-wise-content-tertiary font-normal">JKL</span>}
              {num === '6' && <span className="text-xs text-wise-content-tertiary font-normal">MNO</span>}
              {num === '7' && <span className="text-xs text-wise-content-tertiary font-normal">PQRS</span>}
              {num === '8' && <span className="text-xs text-wise-content-tertiary font-normal">TUV</span>}
              {num === '9' && <span className="text-xs text-wise-content-tertiary font-normal">WXYZ</span>}
            </button>
          ))}
          <button
            onClick={handleDecimal}
            className="h-16 bg-wise-background-elevated rounded-2xl flex items-center justify-center text-wise-content-primary font-semibold text-2xl hover:bg-wise-background-neutral transition-colors"
          >
            .
          </button>
          <button
            onClick={() => handleNumberInput('0')}
            className="h-16 bg-wise-background-elevated rounded-2xl flex items-center justify-center text-wise-content-primary font-semibold text-2xl hover:bg-wise-background-neutral transition-colors"
          >
            0
          </button>
          <button
            onClick={handleBackspace}
            className="h-16 bg-wise-background-elevated rounded-2xl flex items-center justify-center text-wise-content-primary hover:bg-wise-background-neutral transition-colors"
          >
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M21 4H8l-7 8 7 8h13a2 2 0 002-2V6a2 2 0 00-2-2z" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="18" y1="9" x2="12" y2="15" strokeLinecap="round" strokeLinejoin="round" />
              <line x1="12" y1="9" x2="18" y2="15" strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          </button>
        </div>

        {/* Continue Button */}
        <Button
          variant="primary"
          size="large"
          onClick={() => onContinue(quote)}
          disabled={!hasValidAmount || isLoadingQuote}
          className="w-full"
        >
          {isLoadingQuote ? 'Loading...' : 'Continue'}
        </Button>
      </div>
    </div>
  );
}
