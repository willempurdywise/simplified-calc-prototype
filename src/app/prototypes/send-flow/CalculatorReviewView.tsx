import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Lock, Clock, ReceiptText, ChevronRight, X } from 'lucide-react';
import Button from '@/app/components/Button';
import { RecipientProfile } from '@/app/utils/recipientData';
import Image from 'next/image';
import { createQuote, WiseQuote, formatAmount } from '@/app/utils/wiseApiService';

interface CalculatorReviewViewProps {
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

export function CalculatorReviewView({
  recipient,
  fromAmount,
  toAmount,
  fromCurrency,
  toCurrency,
  onFromAmountChange,
  onToAmountChange,
  onContinue,
  onBack,
}: CalculatorReviewViewProps) {
  const [focusedInput, setFocusedInput] = useState<'from' | 'to'>('from');
  const [quote, setQuote] = useState<WiseQuote | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [isLoadingReviewDetails, setIsLoadingReviewDetails] = useState(false);
  const [reviewDetailsLoaded, setReviewDetailsLoaded] = useState(false);
  const [showKeyboard, setShowKeyboard] = useState(true);
  const [showFeesModal, setShowFeesModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [feesTab, setFeesTab] = useState<'breakdown' | 'comparison'>('breakdown');

  const exchangeRate = quote?.rate || 1.3594;
  const fee = quote?.fee || 1.44;
  const paymentMethodName = 'Barclays';
  const estimatedDelivery = quote?.deliveryEstimate || 'in 10 hours';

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
        setReviewDetailsLoaded(false);
        return;
      }

      if (numAmount < 1) {
        return;
      }

      setIsLoadingQuote(true);
      const newQuote = await createQuote(fromCurrency, toCurrency, numAmount);

      if (newQuote) {
        setQuote(newQuote);
        onToAmountChange(newQuote.targetAmount.toString());
      }

      setIsLoadingQuote(false);
    };

    const timeoutId = setTimeout(() => {
      if (focusedInput === 'from') {
        fetchQuote();
      }
    }, 500);

    return () => clearTimeout(timeoutId);
  }, [fromAmount, fromCurrency, toCurrency, focusedInput]);

  // Load review details after user stops typing (1.5s delay)
  useEffect(() => {
    const numAmount = parseFloat(fromAmount) || 0;

    if (numAmount === 0) {
      setReviewDetailsLoaded(false);
      return;
    }

    if (numAmount < 1) {
      return;
    }

    setIsLoadingReviewDetails(true);
    setReviewDetailsLoaded(false);

    const timeoutId = setTimeout(() => {
      console.log('Loading review details in background...');
      // Simulate loading the review details
      setTimeout(() => {
        setIsLoadingReviewDetails(false);
        setReviewDetailsLoaded(true);
        console.log('Review details loaded!');
      }, 800); // Simulate API delay
    }, 1500); // Wait 1.5s after user stops typing

    return () => clearTimeout(timeoutId);
  }, [fromAmount, toCurrency]);

  useEffect(() => {
    if (focusedInput === 'to') {
      const numAmount = parseFloat(toAmount) || 0;
      if (numAmount === 0) {
        onFromAmountChange('0');
      } else {
        onFromAmountChange((numAmount / exchangeRate).toFixed(2));
      }
    }
  }, [toAmount, focusedInput]);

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

  const handleContinueClick = () => {
    setShowKeyboard(false);
  };

  const hasValidAmount = parseFloat(fromAmount || '0') > 0;

  const formatNumberWithCommas = (value: string, forceDecimals: boolean = false): string => {
    const numValue = parseFloat(value) || 0;

    if (forceDecimals) {
      // In review mode, always show 2 decimal places
      const formatted = numValue.toFixed(2);
      const parts = formatted.split('.');
      const integerPart = parts[0];
      const decimalPart = parts[1];
      const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
      return `${formattedInteger}.${decimalPart}`;
    }

    // In input mode, show raw value with commas
    const parts = value.split('.');
    const integerPart = parts[0];
    const decimalPart = parts[1];
    const formattedInteger = integerPart.replace(/\B(?=(\d{3})+(?!\d))/g, ',');
    return decimalPart !== undefined ? `${formattedInteger}.${decimalPart}` : formattedInteger;
  };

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
    <div className="h-full bg-wise-background-screen flex flex-col relative overflow-hidden">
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
      <div className="px-4 py-4 flex justify-between items-center flex-shrink-0 z-10">
        <Button variant="neutral-grey" size="large" iconOnly onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <div className="flex items-center gap-2 bg-wise-background-neutral px-4 py-2 rounded-full">
          <Lock className="h-4 w-4 text-wise-content-tertiary" />
          <span className="text-sm font-medium text-wise-content-primary">
            1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}
          </span>
        </div>
      </div>

      {/* Amount Display - Always Visible */}
      <div className="px-4 py-4 flex-shrink-0 z-10">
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
              onClick={() => {
                if (!showKeyboard) {
                  setShowKeyboard(true);
                }
                setFocusedInput('from');
              }}
              className="flex-1 text-right font-bold text-wise-green-forest font-wise leading-tight transition-all duration-200 flex items-center justify-end gap-1"
              style={{
                fontSize: showKeyboard && focusedInput === 'from' ? getActiveFontSize(fromAmount) : getInactiveFontSize(fromAmount),
              }}
            >
              <motion.span
                key={fromAmount}
                initial={{ opacity: 0.92 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              >
                {formatNumberWithCommas(fromAmount || '0', !showKeyboard)}
              </motion.span>
              {showKeyboard && focusedInput === 'from' && (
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

        <div className="mb-2">
          <label className="text-sm text-wise-content-secondary mb-2 block">
            {recipient?.name || 'Goldman Sachs Bank USA, Salt Lake City Branch'} gets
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
              onClick={() => {
                if (!showKeyboard) {
                  setShowKeyboard(true);
                }
                setFocusedInput('to');
              }}
              className="flex-1 text-right font-bold text-wise-content-secondary font-wise leading-tight transition-all duration-200 flex items-center justify-end gap-1"
              style={{
                fontSize: showKeyboard && focusedInput === 'to' ? getActiveFontSize(toAmount) : getInactiveFontSize(toAmount),
              }}
            >
              <motion.span
                key={toAmount}
                initial={{ opacity: 0.92 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.25, ease: [0.4, 0, 0.2, 1] }}
              >
                {formatNumberWithCommas(toAmount || '0', !showKeyboard)}
              </motion.span>
              {showKeyboard && focusedInput === 'to' && (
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
      </div>

      {/* Review Details - Always visible, loads in background while keyboard is open */}
      <div className="flex-1 overflow-y-auto px-4 pb-6" style={{ paddingBottom: showKeyboard ? '420px' : '24px' }}>
        <AnimatePresence>
          {(isLoadingReviewDetails || reviewDetailsLoaded) && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
              <div className="border-t border-wise-border-neutral mb-6"></div>

              {isLoadingReviewDetails ? (
                /* Loading State */
                <>
                  {/* Payment Method Skeleton */}
                  <div className="w-full flex items-center justify-between py-4 border-b border-wise-border-neutral">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-wise-background-neutral rounded-full animate-pulse"></div>
                      <div>
                        <div className="h-3 w-16 bg-wise-background-neutral rounded mb-2 animate-pulse"></div>
                        <div className="h-4 w-24 bg-wise-background-neutral rounded animate-pulse"></div>
                      </div>
                    </div>
                    <div className="h-8 w-16 bg-wise-background-neutral rounded-full animate-pulse"></div>
                  </div>

                  {/* Arrival Time Skeleton */}
                  <div className="w-full flex items-center justify-between py-4 border-b border-wise-border-neutral">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-wise-background-neutral rounded-full animate-pulse"></div>
                      <div>
                        <div className="h-3 w-12 bg-wise-background-neutral rounded mb-2 animate-pulse"></div>
                        <div className="h-4 w-32 bg-wise-background-neutral rounded animate-pulse"></div>
                      </div>
                    </div>
                    <div className="h-8 w-20 bg-wise-background-neutral rounded-full animate-pulse"></div>
                  </div>

                  {/* Total Fees Skeleton */}
                  <div className="w-full flex items-center justify-between py-4 border-b border-wise-border-neutral">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-wise-background-neutral rounded-full animate-pulse"></div>
                      <div>
                        <div className="h-3 w-16 bg-wise-background-neutral rounded mb-2 animate-pulse"></div>
                        <div className="h-4 w-40 bg-wise-background-neutral rounded animate-pulse"></div>
                      </div>
                    </div>
                    <div className="h-4 w-20 bg-wise-background-neutral rounded animate-pulse"></div>
                  </div>
                </>
              ) : reviewDetailsLoaded ? (
                /* Loaded State */
                <>
                  {/* Payment Method */}
                  <div className="w-full flex items-center justify-between py-4 border-b border-wise-border-neutral">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-wise-background-neutral rounded-full flex items-center justify-center">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-xs text-white font-bold">B</span>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className="text-sm text-wise-content-tertiary">Paying with</p>
                    <p className="font-semibold text-wise-content-primary">{paymentMethodName}</p>
                  </div>
                </div>
                <Button variant="neutral" size="small" onClick={() => setShowPaymentModal(true)}>
                  Change
                </Button>
              </div>

              {/* Arrival Time */}
              <div className="w-full flex items-center justify-between py-4 border-b border-wise-border-neutral">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-wise-background-neutral rounded-full flex items-center justify-center">
                    <Clock className="h-5 w-5 text-wise-content-secondary" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm text-wise-content-tertiary">Arrives</p>
                    <p className="font-semibold text-wise-content-primary">Today - {estimatedDelivery}</p>
                  </div>
                </div>
                <Button variant="neutral" size="small" onClick={() => setShowScheduleModal(true)}>
                  Schedule
                </Button>
              </div>

              {/* Total Fees */}
              <button
                onClick={() => setShowFeesModal(true)}
                className="w-full flex items-center justify-between py-4 border-b border-wise-border-neutral"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-wise-background-neutral rounded-full flex items-center justify-center">
                    <ReceiptText className="h-5 w-5 text-wise-content-secondary" />
                  </div>
                  <div className="text-left">
                    <p className="text-sm text-wise-content-tertiary">Total fees</p>
                    <p className="font-semibold text-wise-content-primary">Included in {fromCurrency} amount</p>
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <span className="font-semibold text-wise-content-primary">{fee.toFixed(2)} {fromCurrency}</span>
                  <ChevronRight className="h-4 w-4 text-wise-content-tertiary" />
                </div>
              </button>

                  {/* Reference */}
                  <div className="mt-6">
                    <label className="text-sm text-wise-content-secondary mb-2 block">
                      Reference for {recipient?.name || 'Goldman Sachs Bank USA, Salt Lake City Branch'} (optional)
                    </label>
                    <input
                      type="text"
                      className="w-full px-4 py-3 border border-wise-interactive-secondary rounded-xl text-wise-content-primary focus:border-wise-interactive-primary"
                      placeholder=""
                    />
                  </div>
                </>
              ) : null}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* iOS-Style Keyboard - Slides down when Hide is pressed */}
      <AnimatePresence>
        {showKeyboard && (
          <motion.div
            initial={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="absolute bottom-0 left-0 right-0 pb-8"
            style={{
              backgroundColor: '#D1D5DB',
              boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.1)'
            }}
          >
            {/* Hide Button */}
            <div className="flex justify-end px-3 pt-2 pb-3">
              <button
                onClick={handleContinueClick}
                disabled={!hasValidAmount || isLoadingQuote || !reviewDetailsLoaded}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full text-wise-content-primary font-semibold text-base disabled:opacity-40 disabled:cursor-not-allowed hover:bg-gray-50 transition-colors shadow-sm"
              >
                Hide
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                  <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              </button>
            </div>

            {/* Number Pad */}
            <div className="px-2">
              <div className="grid grid-cols-3 gap-[6px]">
                {['1', '2', '3', '4', '5', '6', '7', '8', '9'].map((num) => (
                  <button
                    key={num}
                    onClick={() => handleNumberInput(num)}
                    className="h-14 bg-white rounded-lg flex flex-col items-center justify-center text-wise-content-primary font-light text-[28px] hover:bg-gray-100 active:bg-gray-200 transition-colors shadow-sm"
                    style={{ lineHeight: 1 }}
                  >
                    <span className="leading-none">{num}</span>
                    {num === '2' && <span className="text-[9px] text-wise-content-tertiary font-normal leading-none mt-0.5">ABC</span>}
                    {num === '3' && <span className="text-[9px] text-wise-content-tertiary font-normal leading-none mt-0.5">DEF</span>}
                    {num === '4' && <span className="text-[9px] text-wise-content-tertiary font-normal leading-none mt-0.5">GHI</span>}
                    {num === '5' && <span className="text-[9px] text-wise-content-tertiary font-normal leading-none mt-0.5">JKL</span>}
                    {num === '6' && <span className="text-[9px] text-wise-content-tertiary font-normal leading-none mt-0.5">MNO</span>}
                    {num === '7' && <span className="text-[9px] text-wise-content-tertiary font-normal leading-none mt-0.5">PQRS</span>}
                    {num === '8' && <span className="text-[9px] text-wise-content-tertiary font-normal leading-none mt-0.5">TUV</span>}
                    {num === '9' && <span className="text-[9px] text-wise-content-tertiary font-normal leading-none mt-0.5">WXYZ</span>}
                  </button>
                ))}
                <button
                  onClick={handleDecimal}
                  className="h-14 bg-white rounded-lg flex items-center justify-center text-wise-content-primary font-light text-[28px] hover:bg-gray-100 active:bg-gray-200 transition-colors shadow-sm"
                  style={{ lineHeight: 1 }}
                >
                  <span className="leading-none">.</span>
                </button>
                <button
                  onClick={() => handleNumberInput('0')}
                  className="h-14 bg-white rounded-lg flex items-center justify-center text-wise-content-primary font-light text-[28px] hover:bg-gray-100 active:bg-gray-200 transition-colors shadow-sm"
                  style={{ lineHeight: 1 }}
                >
                  <span className="leading-none">0</span>
                </button>
                <button
                  onClick={handleBackspace}
                  className="h-14 bg-white rounded-lg flex items-center justify-center text-wise-content-primary hover:bg-gray-100 active:bg-gray-200 transition-colors shadow-sm"
                >
                  <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M21 4H8l-7 8 7 8h13a2 2 0 002-2V6a2 2 0 00-2-2z" strokeLinecap="round" strokeLinejoin="round" />
                    <line x1="18" y1="9" x2="12" y2="15" strokeLinecap="round" strokeLinejoin="round" />
                    <line x1="12" y1="9" x2="18" y2="15" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Final Continue Button - Shows when keyboard is hidden */}
      {!showKeyboard && (
        <div className="px-4 pb-6 flex-shrink-0">
          <Button
            variant="primary"
            size="large"
            onClick={() => onContinue(quote)}
            className="w-full"
          >
            Continue
          </Button>
        </div>
      )}

      {/* Fees Modal */}
      {showFeesModal && (
        <div className="absolute inset-0 bg-black bg-opacity-40 flex items-end z-50">
          <div className="bg-white w-full rounded-t-3xl p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <h2 className="font-wise text-3xl uppercase font-extrabold text-wise-content-primary">
                TOTAL FEES
              </h2>
              <button onClick={() => setShowFeesModal(false)} className="p-2 hover:bg-wise-background-neutral rounded-full">
                <X className="h-6 w-6 text-wise-content-primary" />
              </button>
            </div>

            <div className="flex gap-2 mb-6 bg-wise-interactive-neutral-grey-mid p-1 rounded-full">
              <button
                onClick={() => setFeesTab('breakdown')}
                className={`flex-1 px-4 py-2 rounded-full font-semibold text-sm transition-colors ${
                  feesTab === 'breakdown'
                    ? 'bg-white text-wise-content-primary shadow-sm'
                    : 'text-wise-content-secondary'
                }`}
              >
                Breakdown
              </button>
              <button
                onClick={() => setFeesTab('comparison')}
                className={`flex-1 px-4 py-2 rounded-full font-semibold text-sm transition-colors ${
                  feesTab === 'comparison'
                    ? 'bg-white text-wise-content-primary shadow-sm'
                    : 'text-wise-content-secondary'
                }`}
              >
                Comparison
              </button>
            </div>

            {feesTab === 'breakdown' && (
              <div className="space-y-4">
                <div className="flex justify-between py-3">
                  <span className="text-wise-content-secondary">You send</span>
                  <span className="font-semibold text-wise-content-primary">{formatAmount(parseFloat(fromAmount), fromCurrency)}</span>
                </div>
                <div className="border-t border-wise-border-neutral pt-3">
                  <div className="flex justify-between py-2">
                    <span className="text-wise-content-secondary">
                      Our fee <span className="text-xs">({((fee / parseFloat(fromAmount)) * 100).toFixed(2)}%)</span>
                    </span>
                    <span className="font-semibold text-wise-content-primary">{formatAmount(fee, fromCurrency)}</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-wise-content-secondary">Amount we convert</span>
                    <span className="font-semibold text-wise-content-primary">{formatAmount(parseFloat(fromAmount) - fee, fromCurrency)}</span>
                  </div>
                </div>
                <div className="border-t border-wise-border-neutral pt-3">
                  <div className="flex justify-between py-2">
                    <span className="text-wise-content-secondary">Exchange rate</span>
                    <span className="font-semibold text-wise-content-primary">1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}</span>
                  </div>
                </div>
                <div className="flex justify-between py-4 bg-wise-interactive-neutral-grey-light rounded-xl px-4 mt-4">
                  <div>
                    <p className="font-bold text-wise-content-primary text-lg">Recipient gets</p>
                    <p className="text-sm text-wise-content-tertiary">{estimatedDelivery}</p>
                  </div>
                  <span className="font-bold text-wise-content-primary text-lg">{formatAmount(parseFloat(toAmount), toCurrency)}</span>
                </div>
              </div>
            )}

            {feesTab === 'comparison' && (
              <div className="text-center py-8 text-wise-content-tertiary">
                <p>Compare with other providers</p>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Payment Method Modal */}
      {showPaymentModal && (
        <div className="absolute inset-0 bg-black bg-opacity-40 flex items-end z-50">
          <div className="bg-white w-full rounded-t-3xl p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <h2 className="font-wise text-2xl uppercase font-extrabold text-wise-content-primary">
                Choose how to pay
              </h2>
              <button onClick={() => setShowPaymentModal(false)} className="p-2 hover:bg-wise-background-neutral rounded-full">
                <X className="h-6 w-6 text-wise-content-primary" />
              </button>
            </div>

            <div className="space-y-2">
              <button className="w-full flex items-center justify-between py-4 border-b border-wise-border-neutral hover:bg-wise-background-neutral transition-colors">
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 bg-wise-background-neutral rounded-full flex items-center justify-center">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-xs text-white font-bold">B</span>
                    </div>
                  </div>
                  <div className="text-left">
                    <p className="font-semibold text-wise-content-primary mb-1">Barclays</p>
                    <p className="text-sm text-wise-content-secondary">
                      <span className="font-medium">{formatAmount(fee, fromCurrency)}</span> fee • Should arrive <span className="font-semibold">{estimatedDelivery}</span>
                    </p>
                  </div>
                </div>
                <ChevronRight className="h-5 w-5 text-wise-content-tertiary" />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Schedule Modal */}
      {showScheduleModal && (
        <div className="absolute inset-0 bg-black bg-opacity-40 flex items-end z-50">
          <div className="bg-white w-full rounded-t-3xl p-6 max-h-[80vh] overflow-y-auto">
            <div className="flex justify-between items-start mb-6">
              <h2 className="font-wise text-2xl uppercase font-extrabold text-wise-content-primary leading-tight">
                Create a scheduled or recurring transfer
              </h2>
              <button onClick={() => setShowScheduleModal(false)} className="p-2 hover:bg-wise-background-neutral rounded-full">
                <X className="h-6 w-6 text-wise-content-primary" />
              </button>
            </div>
            <p className="text-wise-content-secondary text-base mb-6">
              You can choose to send this transfer at a later date, and whether it repeats.
            </p>
            <div className="mb-8">
              <label className="text-sm font-semibold text-wise-content-primary mb-2 block">Date</label>
              <select className="w-full px-4 py-4 border border-wise-interactive-secondary rounded-xl">
                <option value="">Select a date</option>
                <option value="tomorrow">Tomorrow</option>
                <option value="next-week">Next week</option>
              </select>
            </div>
            <Button variant="primary" size="large" className="w-full mb-3">
              Set schedule
            </Button>
            <Button variant="neutral" size="large" onClick={() => setShowScheduleModal(false)} className="w-full">
              Send now instead
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
