import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Lock, Clock, ReceiptText, ChevronRight, ChevronDown, X, Sparkles, Zap, Eye } from 'lucide-react';
import Button from '@/app/components/Button';
import { RecipientProfile, isWiseRecipient } from '@/app/utils/recipientData';
import Image from 'next/image';
import { createQuote, WiseQuote, formatAmount } from '@/app/utils/wiseApiService';
import { PaymentMethodSelector } from '@/app/components/PaymentMethodSelector';
import { getPaymentMethodById, getPaymentMethodsForCurrency } from '@/app/utils/paymentMethodData';
import { getDefaultPaymentMethod, WISE_BALANCES } from '@/app/utils/paymentMethodSelection';
import { getDefaultNewCustomerPaymentMethod, calculateNewCustomerFee, formatDeliveryTime, getAllNewCustomerPaymentMethods } from '@/app/utils/newCustomerPaymentRules';

interface CalculatorReviewViewProps {
  direction?: 'forward' | 'backward';
  recipient: RecipientProfile | null;
  fromAmount: string;
  toAmount: string;
  fromCurrency: string;
  toCurrency: string;
  selectedPaymentMethodId: string;
  onFromAmountChange: (value: string) => void;
  onToAmountChange: (value: string) => void;
  onFromCurrencyChange: (currency: string) => void;
  onToCurrencyChange: (currency: string) => void;
  onPaymentMethodChange: (methodId: string) => void;
  onContinue: (quote: WiseQuote | null) => void;
  onBack: () => void;
  // Optional props for visualization/demo purposes
  initialShowKeyboard?: boolean;
  initialReviewDetailsLoaded?: boolean;
  initialShowRecipientDetails?: boolean;
  initialShowAlphaKeyboard?: boolean;
  newCustomerMode?: boolean; // Show generic payment methods without bank details
  // Reference props (optional, for external state management)
  referenceText?: string;
  referenceText2?: string;
  onReferenceTextChange?: (value: string) => void;
  onReferenceText2Change?: (value: string) => void;
}

export function CalculatorReviewView({
  direction = 'forward',
  recipient,
  fromAmount,
  toAmount,
  fromCurrency,
  toCurrency,
  selectedPaymentMethodId,
  onFromAmountChange,
  onToAmountChange,
  onFromCurrencyChange,
  onToCurrencyChange,
  onPaymentMethodChange,
  onContinue,
  onBack,
  initialShowKeyboard = true,
  initialReviewDetailsLoaded = false,
  initialShowRecipientDetails = false,
  initialShowAlphaKeyboard = false,
  newCustomerMode = false,
  referenceText: externalReferenceText,
  referenceText2: externalReferenceText2,
  onReferenceTextChange,
  onReferenceText2Change,
}: CalculatorReviewViewProps) {
  const [focusedInput, setFocusedInput] = useState<'from' | 'to'>('from');
  const [quote, setQuote] = useState<WiseQuote | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [isLoadingReviewDetails, setIsLoadingReviewDetails] = useState(false);
  const [reviewDetailsLoaded, setReviewDetailsLoaded] = useState(initialReviewDetailsLoaded);
  const [showKeyboard, setShowKeyboard] = useState(initialShowKeyboard);
  const [showFeesModal, setShowFeesModal] = useState(false);
  const [showPaymentMethodSelector, setShowPaymentMethodSelector] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showRecipientDetailsModal, setShowRecipientDetailsModal] = useState(initialShowRecipientDetails);
  const [showReferenceInput, setShowReferenceInput] = useState(false);
  // Use external state if provided, otherwise use internal state
  const [internalReferenceText, setInternalReferenceText] = useState('');
  const [internalReferenceText2, setInternalReferenceText2] = useState('');
  const referenceText = externalReferenceText !== undefined ? externalReferenceText : internalReferenceText;
  const referenceText2 = externalReferenceText2 !== undefined ? externalReferenceText2 : internalReferenceText2;
  const setReferenceText = onReferenceTextChange || setInternalReferenceText;
  const setReferenceText2 = onReferenceText2Change || setInternalReferenceText2;
  const [showSecondReference, setShowSecondReference] = useState(false);
  const [isReferenceFocused, setIsReferenceFocused] = useState(true);
  const [showAlphaKeyboard, setShowAlphaKeyboard] = useState(initialShowAlphaKeyboard);
  const [editingReference, setEditingReference] = useState<1 | 2>(1);
  const referenceInputRef = useRef<HTMLInputElement>(null);
  const textMeasureRef = useRef<HTMLSpanElement>(null);
  const textMeasureRef2 = useRef<HTMLSpanElement>(null);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [cursorPosition2, setCursorPosition2] = useState(0);

  // Auto-focus reference input when alpha keyboard opens
  useEffect(() => {
    if (showAlphaKeyboard && referenceInputRef.current) {
      // Use requestAnimationFrame to ensure DOM is ready
      requestAnimationFrame(() => {
        setTimeout(() => {
          referenceInputRef.current?.focus();
          // Ensure cursor is at the end of text
          const input = referenceInputRef.current;
          if (input) {
            input.setSelectionRange(input.value.length, input.value.length);
          }
        }, 50); // Short delay for animation
      });
    }
  }, [showAlphaKeyboard]);

  // Update cursor position when reference text changes
  useEffect(() => {
    if (textMeasureRef.current) {
      setCursorPosition(textMeasureRef.current.offsetWidth);
    }
  }, [referenceText]);

  // Update cursor position for second reference
  useEffect(() => {
    if (textMeasureRef2.current) {
      setCursorPosition2(textMeasureRef2.current.offsetWidth);
    }
  }, [referenceText2]);
  const [feesTab, setFeesTab] = useState<'breakdown' | 'comparison'>('breakdown');
  const [isSameCurrency, setIsSameCurrency] = useState(false);
  const [feeIncluded, setFeeIncluded] = useState<boolean>(true);
  const [animatedSecondaryAmount, setAnimatedSecondaryAmount] = useState<number>(0);
  const prevSecondaryAmountRef = useRef<number>(0);
  const [labelAnimationDirection, setLabelAnimationDirection] = useState<'up' | 'down'>('down');

  // Track if user has manually selected a payment method
  const [hasManualSelection, setHasManualSelection] = useState(false);
  const previousCurrencyRef = useRef<string>(fromCurrency);
  const currencyChangeFromPaymentMethodRef = useRef(false);
  const isSwitchingFromSameToCross = useRef(false);

  // Track payment method loading state
  const [isPaymentMethodLoading, setIsPaymentMethodLoading] = useState(false);
  const [showPaymentMethod, setShowPaymentMethod] = useState(true); // Always show by default when landing on calculator

  // Track new customer payment method selection
  const [selectedNewCustomerPaymentMethodId, setSelectedNewCustomerPaymentMethodId] = useState<string>('debit_card');

  // Get current payment method details
  const selectedPaymentMethod = getPaymentMethodById(selectedPaymentMethodId);

  // Get new customer payment method info
  const amount = parseFloat(fromAmount) || 0;

  // In new customer mode, get the method details for the selected payment method ID
  const selectedNewCustomerMethod = newCustomerMode && selectedNewCustomerPaymentMethodId
    ? getAllNewCustomerPaymentMethods(fromCurrency).find(m => m.id === selectedNewCustomerPaymentMethodId)
    : null;

  // In new customer mode, show generic payment method name and calculate fees from rules
  const paymentMethodName = newCustomerMode && selectedNewCustomerMethod
    ? selectedNewCustomerMethod.name
    : newCustomerMode
    ? 'Select method'
    : (selectedPaymentMethod?.truncatedDisplay || 'Select method');

  const exchangeRate = quote?.rate || 1.3594;
  const fee = newCustomerMode && selectedNewCustomerMethod && amount > 0
    ? calculateNewCustomerFee(amount, selectedNewCustomerMethod.feePercent)
    : (quote?.fee || 1.44);
  const estimatedDelivery = newCustomerMode && selectedNewCustomerMethod
    ? formatDeliveryTime(selectedNewCustomerMethod.deliveryTime)
    : (quote?.deliveryEstimate || 'in 10 hours');

  // Calculate secondary amounts based on fee inclusion state
  const totalYouPay = parseFloat(fromAmount) + fee;  // When fees excluded
  const totalYouGet = parseFloat(toAmount) - fee;     // When fees included
  const secondaryAmount = feeIncluded ? totalYouGet : totalYouPay;
  const secondaryLabel = feeIncluded ? "Total you'll get" : "Total you'll pay";

  // Animate secondary amount changes
  useEffect(() => {
    const startValue = prevSecondaryAmountRef.current || secondaryAmount;
    const endValue = secondaryAmount;

    if (Math.abs(startValue - endValue) < 0.01) {
      setAnimatedSecondaryAmount(endValue);
      prevSecondaryAmountRef.current = endValue;
      return;
    }

    console.log('Parent: animating from', startValue, 'to', endValue);

    const duration = 250;
    const startTime = performance.now();
    let animationFrame: number;

    const animate = (currentTime: number) => {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);

      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const currentValue = startValue + (endValue - startValue) * easeProgress;

      setAnimatedSecondaryAmount(currentValue);

      if (progress < 1) {
        animationFrame = requestAnimationFrame(animate);
      } else {
        prevSecondaryAmountRef.current = endValue;
        setAnimatedSecondaryAmount(endValue);
      }
    };

    animationFrame = requestAnimationFrame(animate);

    return () => {
      if (animationFrame) {
        cancelAnimationFrame(animationFrame);
      }
    };
  }, [secondaryAmount]);

  // Detect same-currency transfers
  useEffect(() => {
    const sameCurrency = fromCurrency === toCurrency;
    const wasSameCurrency = isSameCurrency;
    setIsSameCurrency(sameCurrency);

    // If switching to same currency, focus on "to" field and show keyboard
    if (sameCurrency && focusedInput === 'from') {
      setFocusedInput('to');
      setShowKeyboard(true);
    }

    // If switching from same currency to cross currency, preserve "to" amount
    if (!sameCurrency && wasSameCurrency) {
      // Mark that we're switching modes
      isSwitchingFromSameToCross.current = true;

      // Preserve the "to" amount and keep focus on "to" field
      // This will trigger the reverse calculation effect
      const toAmountNum = parseFloat(toAmount) || 0;
      if (toAmountNum > 0) {
        console.log('Switching same->cross: preserving toAmount=', toAmountNum);
        // Set focus to 'to' so the reverse calculation effect runs
        setFocusedInput('to');
        setShowKeyboard(true);
      } else {
        if (focusedInput === 'to') {
          setFocusedInput('from');
          setShowKeyboard(true);
        }
      }
    }

    // For same-currency Wise transfers, show the payment method immediately
    const currentMethod = getPaymentMethodById(selectedPaymentMethodId);
    console.log('Same currency check:', {
      sameCurrency,
      currentMethodType: currentMethod?.type,
      selectedPaymentMethodId,
      shouldShow: sameCurrency && currentMethod?.type === 'wise'
    });
    if (sameCurrency && currentMethod?.type === 'wise') {
      console.log('Setting showPaymentMethod to true for same-currency Wise transfer');
      setShowPaymentMethod(true);
    }
  }, [fromCurrency, toCurrency, selectedPaymentMethodId]);

  // Update fromCurrency when payment method changes to a different currency
  // Only do this for manual selections to avoid loops with auto-selection
  useEffect(() => {
    if (!hasManualSelection) {
      return; // Skip if this was an auto-selection
    }

    const currentMethod = getPaymentMethodById(selectedPaymentMethodId);
    if (currentMethod && currentMethod.currencies.length > 0) {
      const paymentMethodCurrency = currentMethod.currencies[0];
      if (paymentMethodCurrency !== fromCurrency) {
        // Payment method is in a different currency, update fromCurrency
        currencyChangeFromPaymentMethodRef.current = true;
        onFromCurrencyChange(paymentMethodCurrency);
      }
    }
  }, [selectedPaymentMethodId, onFromCurrencyChange, fromCurrency, hasManualSelection]);

  // Auto-select payment method based on currency and amount
  useEffect(() => {
    const amount = parseFloat(fromAmount) || 0;
    const currencyChanged = previousCurrencyRef.current !== fromCurrency;

    // Update currency ref
    previousCurrencyRef.current = fromCurrency;

    // Reset manual selection flag if currency changes (but not if the change was caused by payment method selection)
    if (currencyChanged) {
      if (currencyChangeFromPaymentMethodRef.current) {
        console.log('Currency change was from payment method selection - keeping hasManualSelection');
        // Reset the flag for next time
        currencyChangeFromPaymentMethodRef.current = false;
      } else {
        console.log('Currency changed externally - resetting hasManualSelection');
        setHasManualSelection(false);
      }
    }

    let loadTimer: NodeJS.Timeout | undefined;

    // Handle payment method visibility and loading
    // Always show payment method by default - it helps users know what account we're defaulting to
    // UNLESS we're in new customer mode, where we only show it after amount is entered
    if (amount === 0) {
      // No amount entered yet
      if (newCustomerMode) {
        // New customer mode: hide payment method until amount is entered
        console.log('Amount is 0 in new customer mode - hiding payment method');
        setShowPaymentMethod(false);
        setIsPaymentMethodLoading(false);
      } else {
        // Standard mode: show the default payment method without any loading states
        console.log('Amount is 0 - showing default payment method');
        setShowPaymentMethod(true);
        setIsPaymentMethodLoading(false);
      }
    } else if (!showPaymentMethod) {
      // Amount entered, show loading state then load payment method
      setIsPaymentMethodLoading(true);

      loadTimer = setTimeout(() => {
        // In new customer mode, use simplified payment rules
        if (newCustomerMode) {
          // Only auto-select if user hasn't manually chosen a method
          if (!hasManualSelection) {
            const newCustomerMethod = getDefaultNewCustomerPaymentMethod(fromCurrency, amount);
            if (newCustomerMethod) {
              console.log('New customer mode: auto-selected', newCustomerMethod.name);
              setSelectedNewCustomerPaymentMethodId(newCustomerMethod.id);
            }
          }
          setIsPaymentMethodLoading(false);
          setShowPaymentMethod(true);
          return;
        }

        // Standard mode logic
        // Check if we should auto-select
        const shouldAutoSelect = !hasManualSelection || currencyChanged;

        // Or if the current selection is a Wise balance that's insufficient
        const currentMethod = getPaymentMethodById(selectedPaymentMethodId);
        const isWiseBalance = currentMethod?.type === 'wise';
        const wiseBalance = WISE_BALANCES[fromCurrency] || 0;
        const hasInsufficientBalance = isWiseBalance && amount > wiseBalance;

        if (shouldAutoSelect || hasInsufficientBalance) {
          const defaultMethodId = getDefaultPaymentMethod(fromCurrency, amount);

          if (defaultMethodId && defaultMethodId !== selectedPaymentMethodId) {
            console.log('Switching payment method due to insufficient balance or auto-select');
            // Verify the method exists in our system
            const existingMethod = getPaymentMethodById(defaultMethodId);
            if (existingMethod) {
              // Show shimmer effect during switch
              setIsPaymentMethodLoading(true);
              setShowPaymentMethod(false);

              // Delay the switch to show the animation
              setTimeout(() => {
                onPaymentMethodChange(defaultMethodId);
                // Reset manual selection flag since we're auto-switching
                if (hasInsufficientBalance) {
                  setHasManualSelection(false);
                }
                setIsPaymentMethodLoading(false);
                setShowPaymentMethod(true);
              }, 500);
              return; // Exit early since we're handling the animation
            }
          }
        }

        setIsPaymentMethodLoading(false);
        setShowPaymentMethod(true);
      }, 750); // 0.75 second delay
    } else {
      // Payment method already showing, just update the selection

      // In new customer mode, use simplified payment rules
      if (newCustomerMode) {
        // Only auto-select if user hasn't manually chosen a method
        if (!hasManualSelection) {
          const newCustomerMethod = getDefaultNewCustomerPaymentMethod(fromCurrency, amount);
          if (newCustomerMethod && newCustomerMethod.id !== selectedNewCustomerPaymentMethodId) {
            console.log('New customer mode: switching to', newCustomerMethod.name);
            setIsPaymentMethodLoading(true);
            setShowPaymentMethod(false);

            setTimeout(() => {
              setSelectedNewCustomerPaymentMethodId(newCustomerMethod.id);
              setIsPaymentMethodLoading(false);
              setShowPaymentMethod(true);
            }, 500);
          }
        }
        return;
      }

      // Standard mode logic
      const shouldAutoSelect = !hasManualSelection || currencyChanged;

      // Or if the current selection is a Wise balance that's insufficient
      const currentMethod = getPaymentMethodById(selectedPaymentMethodId);
      const isWiseBalance = currentMethod?.type === 'wise';
      const wiseBalance = WISE_BALANCES[fromCurrency] || 0;
      const hasInsufficientBalance = isWiseBalance && amount > wiseBalance;

      if (shouldAutoSelect || hasInsufficientBalance) {
        const defaultMethodId = getDefaultPaymentMethod(fromCurrency, amount);

        if (defaultMethodId && defaultMethodId !== selectedPaymentMethodId) {
          console.log('Switching payment method due to insufficient balance or auto-select');
          const existingMethod = getPaymentMethodById(defaultMethodId);
          if (existingMethod) {
            // Show shimmer effect during switch
            setIsPaymentMethodLoading(true);
            setShowPaymentMethod(false);

            // Delay the switch to show the animation
            setTimeout(() => {
              onPaymentMethodChange(defaultMethodId);
              // Reset manual selection flag since we're auto-switching
              if (hasInsufficientBalance) {
                setHasManualSelection(false);
              }
              setIsPaymentMethodLoading(false);
              setShowPaymentMethod(true);
            }, 500);
          }
        }
      }
    }

    // Always return cleanup function
    return () => {
      if (loadTimer) {
        clearTimeout(loadTimer);
      }
    };
  }, [fromAmount, fromCurrency, hasManualSelection, onPaymentMethodChange, showPaymentMethod, newCustomerMode, selectedNewCustomerPaymentMethodId]);

  // Fetch initial quote for exchange rate on mount and when currencies change
  useEffect(() => {
    // Skip quote fetch for same-currency transfers
    if (isSameCurrency) {
      return;
    }

    const fetchInitialQuote = async () => {
      console.log('Fetching initial quote for', fromCurrency, 'to', toCurrency);
      const newQuote = await createQuote(fromCurrency, toCurrency, 100);
      if (newQuote) {
        console.log('Quote received:', newQuote);
        setQuote(newQuote);
      }
    };

    fetchInitialQuote();
  }, [fromCurrency, toCurrency, isSameCurrency]);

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

      // In same-currency mode, no conversion needed
      if (isSameCurrency) {
        // Don't sync if we're switching from same to cross currency
        if (!isSwitchingFromSameToCross.current) {
          onToAmountChange(fromAmount);
        }
        return;
      }

      // Reset the flag after checking
      if (isSwitchingFromSameToCross.current) {
        console.log('Resetting isSwitchingFromSameToCross flag');
        isSwitchingFromSameToCross.current = false;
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
  }, [fromAmount, fromCurrency, toCurrency, focusedInput, isSameCurrency]);

  // Load review details after user stops typing (1.5s delay)
  useEffect(() => {
    const numAmount = parseFloat(fromAmount) || 0;

    if (numAmount === 0) {
      setReviewDetailsLoaded(false);
      setIsLoadingReviewDetails(false);
      return;
    }

    if (numAmount < 1) {
      return;
    }

    setIsLoadingReviewDetails(true);
    setReviewDetailsLoaded(false);

    let isCancelled = false;
    let loadTimeoutId: NodeJS.Timeout;

    const timeoutId = setTimeout(() => {
      console.log('Loading review details in background...');
      // Simulate loading the review details
      loadTimeoutId = setTimeout(() => {
        if (!isCancelled) {
          setIsLoadingReviewDetails(false);
          setReviewDetailsLoaded(true);
          console.log('Review details loaded!');
        }
      }, 800); // Simulate API delay
    }, 1500); // Wait 1.5s after user stops typing

    return () => {
      isCancelled = true;
      clearTimeout(timeoutId);
      if (loadTimeoutId) {
        clearTimeout(loadTimeoutId);
      }
    };
  }, [fromAmount, toCurrency, newCustomerMode]);

  useEffect(() => {
    if (focusedInput === 'to') {
      const numAmount = parseFloat(toAmount) || 0;
      if (numAmount === 0) {
        onFromAmountChange('0');
      } else {
        // In same-currency mode, amounts are equal
        if (isSameCurrency) {
          // Don't sync if we're switching modes
          if (!isSwitchingFromSameToCross.current) {
            onFromAmountChange(toAmount);
          }
        } else {
          // Cross-currency: calculate from amount based on to amount
          const calculatedFromAmount = (numAmount / exchangeRate).toFixed(2);
          console.log('Reverse calc: toAmount=', numAmount, 'fromAmount=', calculatedFromAmount, 'rate=', exchangeRate);
          onFromAmountChange(calculatedFromAmount);

          // Reset the switching flag
          if (isSwitchingFromSameToCross.current) {
            console.log('Resetting switch flag after reverse calc');
            isSwitchingFromSameToCross.current = false;
          }
        }
      }
    }
  }, [toAmount, focusedInput, isSameCurrency, exchangeRate]);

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

  const getFlagPath = (currency: string): string => {
    switch (currency) {
      case 'GBP':
        return '/flags/United Kingdom.svg';
      case 'EUR':
        return '/flags/Euro.svg';
      case 'USD':
        return '/flags/United States.svg';
      case 'SGD':
        return '/flags/Singapore.svg';
      case 'CHF':
        return '/flags/Switzerland.svg';
      case 'HKD':
        return '/flags/Hong Kong.svg';
      default:
        return '/flags/United States.svg';
    }
  };

  const truncateRecipientName = (name: string, maxLength: number = 12): string => {
    if (name.length <= maxLength) {
      return name;
    }
    return name.substring(0, maxLength) + '..';
  };

  const getPaymentMethodIcon = (icon?: string) => {
    switch (icon) {
      case 'wise':
        return (
          <div className="w-6 h-6 bg-wise-green-forest rounded-full flex items-center justify-center">
            <span className="text-xs text-white font-bold">W</span>
          </div>
        );
      case 'barclays':
        return (
          <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
            <span className="text-xs text-white font-bold">B</span>
          </div>
        );
      case 'hsbc':
        return (
          <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center">
            <span className="text-xs text-white font-bold">H</span>
          </div>
        );
      case 'visa':
      case 'mastercard':
        return (
          <div className="w-6 h-6 bg-gray-700 rounded-full flex items-center justify-center">
            <span className="text-xs text-white font-bold">💳</span>
          </div>
        );
      default:
        return (
          <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center">
            <span className="text-xs text-white font-bold">
              {icon?.charAt(0).toUpperCase() || '?'}
            </span>
          </div>
        );
    }
  };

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
    if (length <= 6) return '6rem';
    if (length <= 8) return '4.5rem';
    if (length <= 10) return '3.75rem';
    return '3rem';
  };

  const getInactiveFontSize = (value: string) => {
    const length = value.length;
    if (length <= 6) return '3.25rem';
    if (length <= 8) return '2.6rem';
    if (length <= 10) return '2.275rem';
    return '1.95rem';
  };

  const getCursorHeight = (value: string, isActive: boolean) => {
    const length = value.length;
    if (!isActive) return '2rem';
    if (length <= 6) return '5rem';
    if (length <= 8) return '3.75rem';
    if (length <= 10) return '3.125rem';
    return '2.5rem';
  };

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

  const FeeToggleIcon = ({ onClick }: { onClick: () => void }) => (
    <button
      onClick={onClick}
      className="p-0.5"
      aria-label="Toggle fee inclusion"
    >
      <svg xmlns="http://www.w3.org/2000/svg" width="12" height="12" viewBox="0 0 24 24">
        <path fill="currentColor" d="M18.207 9.043L12 2.836L5.793 9.043l1.414 1.414L12 5.664l4.793 4.793zM5.793 14.957L12 21.164l6.207-6.207l-1.414-1.414L12 18.336l-4.793-4.793z"/>
      </svg>
    </button>
  );


  return (
    <motion.div
      className="h-full bg-wise-background-screen flex flex-col relative overflow-hidden absolute inset-0"
      custom={direction}
      variants={variants}
      initial="enter"
      animate="center"
      exit="exit"
      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
    >
      <style jsx>{`
        @keyframes blink {
          0%, 49% {
            opacity: 1;
          }
          50%, 100% {
            opacity: 0;
          }
        }
        @keyframes shimmer-rotate {
          0% {
            background-position: 0% 50%;
          }
          50% {
            background-position: 100% 50%;
          }
          100% {
            background-position: 0% 50%;
          }
        }
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>

      {/* Header */}
      <div className="px-4 py-4 flex justify-between items-center flex-shrink-0 z-10 border-b border-wise-border-neutral">
        <Button variant="neutral-grey" size="large" iconOnly onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <div className="flex flex-col items-center flex-1">
          <h2 className="text-base font-medium text-wise-content-primary font-sans normal-case">Send money</h2>
          {!isSameCurrency && (
            <div className="flex items-center gap-1 mt-0.5">
              <Lock className="h-3 w-3 text-wise-content-tertiary" />
              <span className="text-xs text-wise-content-secondary">
                1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}
              </span>
            </div>
          )}
        </div>

        <button className="flex items-center justify-center">
          <Image
            src="/ai-button.png"
            alt="AI Assistant"
            width={44}
            height={44}
          />
        </button>
      </div>

      {/* Amount Display - Always Visible */}
      <div className="px-4 pt-6 pb-4 flex-shrink-0 z-10">
        {/* You Send - Label and Payment Method (always visible) */}
        <div className="mb-4">
          <div className="flex items-center gap-4">
            <label className="font-semibold text-wise-content-primary whitespace-nowrap">{'From'}</label>
            <div className="flex items-center gap-2 flex-1 justify-end">
              <button
                onClick={() => setShowPaymentMethodSelector(true)}
                className="flex items-center gap-1 px-2 py-1 rounded-full flex-shrink-0 hover:bg-wise-background-neutral transition-colors relative"
                style={{
                  border: isPaymentMethodLoading
                    ? '1px solid transparent'
                    : '1px solid rgb(229, 231, 235)',
                  backgroundImage: isPaymentMethodLoading
                    ? 'linear-gradient(white, white), linear-gradient(90deg, rgba(229,231,235,0.3) 0%, rgba(229,231,235,0.3) 40%, rgba(255,255,255,0.9) 50%, rgba(229,231,235,0.3) 60%, rgba(229,231,235,0.3) 100%)'
                    : undefined,
                  backgroundOrigin: 'border-box',
                  backgroundClip: isPaymentMethodLoading ? 'padding-box, border-box' : undefined,
                  backgroundSize: isPaymentMethodLoading ? '100% 100%, 200% 100%' : undefined,
                  animation: isPaymentMethodLoading ? 'shimmer-rotate 2s ease-in-out infinite' : undefined,
                }}
              >
                {showPaymentMethod ? (
                  // Payment method loaded: Show payment method with animation
                  <motion.div
                    initial={{ opacity: 0, x: 20, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                    className="flex items-center gap-1"
                  >
                    {isSameCurrency && selectedPaymentMethod?.type === 'wise' ? (
                      // Wise account: Show Wise icon, account name, currency
                      <>
                        <div className="w-5 h-5">
                          <Image
                            src="/icons/wise-badge.svg"
                            alt="Wise"
                            width={20}
                            height={20}
                          />
                        </div>
                        <span className="text-sm font-semibold text-wise-content-secondary">{selectedPaymentMethod.accountName || paymentMethodName}</span>
                        <span className="text-wise-content-tertiary text-[3px] leading-none mx-0">•</span>
                        <span className="text-sm font-semibold text-wise-content-primary">{fromCurrency}</span>
                      </>
                    ) : (
                      // External bank: Show bank icon/avatar, account name, currency
                      <>
                        <div className="w-5 h-5 rounded-full overflow-hidden border border-gray-200">
                          {selectedPaymentMethod?.icon ? (
                            <Image
                              src={selectedPaymentMethod.icon}
                              alt={paymentMethodName}
                              width={20}
                              height={20}
                            />
                          ) : (
                            <Image
                              src={getFlagPath(fromCurrency)}
                              alt={fromCurrency}
                              width={20}
                              height={20}
                            />
                          )}
                        </div>
                        <span className="text-sm font-semibold text-wise-content-primary">{paymentMethodName}</span>
                        <span className="text-wise-content-tertiary text-[3px] leading-none mx-0">•</span>
                        <span className="text-sm font-semibold text-wise-content-secondary">{fromCurrency}</span>
                      </>
                    )}
                  </motion.div>
                ) : (
                  // Empty state or loading: Show only currency flag without payment method
                  <>
                    <div className="w-5 h-5 rounded-full overflow-hidden border border-gray-200">
                      <Image
                        src={getFlagPath(fromCurrency)}
                        alt={fromCurrency}
                        width={20}
                        height={20}
                      />
                    </div>
                    <span className="text-sm font-semibold text-wise-content-primary">{fromCurrency}</span>
                  </>
                )}
                <ChevronRight className="h-4 w-4 text-wise-content-primary" />
              </button>
            </div>
          </div>

          {/* Numeric Input - Hidden in same-currency mode */}
          <AnimatePresence>
            {!isSameCurrency && (
              <motion.div
                initial={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                className="flex items-center gap-4 mt-1 overflow-hidden"
              >
                <label className="text-sm text-wise-content-tertiary whitespace-nowrap invisible">From</label>
                <div className="flex items-center gap-2 flex-1 justify-end">
                  <button
                    onClick={() => {
                      if (!showKeyboard) {
                        setShowKeyboard(true);
                      }
                      setFocusedInput('from');
                    }}
                    className="text-right font-bold text-wise-green-forest font-wise leading-tight transition-all duration-200 flex items-center justify-end gap-1"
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
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Divider - Always visible between From and To/To */}
        <div className="border-t border-dashed border-wise-border-neutral my-6" />

        {/* To section - Only show if recipient exists */}
        {recipient !== null && (
          <div className="mb-2">
            <div className="flex items-center gap-4 overflow-hidden">
              <label className="font-semibold text-wise-content-primary whitespace-nowrap flex items-center gap-1 flex-shrink min-w-0">
                <span className="truncate">To</span>
              </label>
              <div className="flex items-center gap-2 flex-shrink-0 ml-auto">
                  <button
                  onClick={() => setShowRecipientDetailsModal(true)}
                  className="flex items-center gap-1 px-2 py-1 border border-wise-border-neutral rounded-full flex-shrink-0 hover:bg-wise-background-neutral transition-colors">
                  <div className="w-5 h-5 rounded-full overflow-hidden border border-gray-200">
                    <Image
                      src={getFlagPath(toCurrency)}
                      alt={toCurrency}
                      width={20}
                      height={20}
                    />
                  </div>
                  {(recipient?.bankName || recipient?.handle || recipient?.accountNumber) && (
                    <>
                      <span className="text-sm font-semibold text-wise-content-primary">{recipient.bankName || recipient.handle || recipient.accountNumber}</span>
                      <span className="text-wise-content-tertiary text-[3px] leading-none mx-0">•</span>
                    </>
                  )}
                  <span className="text-sm font-semibold text-wise-content-secondary">{toCurrency}</span>
                  <ChevronRight className="h-4 w-4 text-wise-content-primary" />
                </button>
            </div>
            <div className="flex items-center gap-4 mt-1 overflow-hidden">
              </div>
              <label className="text-sm text-wise-content-tertiary whitespace-nowrap invisible">To</label>
              <div className="flex items-center gap-2 flex-1 justify-end">
                <button
                  onClick={() => {
                    if (!showKeyboard) {
                      setShowKeyboard(true);
                    }
                    setFocusedInput('to');
                  }}
                  className="text-right font-bold text-wise-green-forest font-wise leading-tight transition-all duration-200 flex items-center justify-end gap-1"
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
                      className="inline-block bg-wise-green-forest"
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
        )}

        {/* Target Currency and Amount - Show when no recipient (new customer mode) */}
        {recipient === null && (
          <div className="mb-2">
            <div className="flex items-center gap-4 overflow-hidden">
              <label className="font-semibold text-wise-content-primary whitespace-nowrap flex items-center gap-1 flex-shrink min-w-0">
                <span className="truncate">To</span>
              </label>
              <div className="flex items-center gap-2 flex-shrink-0 ml-auto">
                <button
                  onClick={() => {}}
                  className="flex items-center gap-1 px-2 py-1 border border-wise-border-neutral rounded-full flex-shrink-0 hover:bg-wise-background-neutral transition-colors">
                  <div className="w-5 h-5 rounded-full overflow-hidden border border-gray-200">
                    <Image
                      src={getFlagPath(toCurrency)}
                      alt={toCurrency}
                      width={20}
                      height={20}
                    />
                  </div>
                  <span className="text-sm font-semibold text-wise-content-primary">{toCurrency}</span>
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                    <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>
            </div>
            <div className="flex items-center gap-4 mt-1 overflow-hidden">
              <label className="text-sm text-wise-content-tertiary whitespace-nowrap invisible">To</label>
              <div className="flex items-center gap-2 flex-1 justify-end">
                <button
                  onClick={() => {
                    if (!showKeyboard) {
                      setShowKeyboard(true);
                    }
                    setFocusedInput('to');
                  }}
                  className="text-right font-bold text-wise-green-forest font-wise leading-tight transition-all duration-200 flex items-center justify-end gap-1"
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
                      className="inline-block bg-wise-green-forest"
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
        )}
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
                  {/* Fees Skeleton */}
                  <div className="w-full flex items-center justify-between py-4">
                    <div className="h-4 w-28 bg-wise-background-neutral rounded animate-pulse"></div>
                    <div className="h-4 w-20 bg-wise-background-neutral rounded animate-pulse"></div>
                  </div>

                  {/* Arrival Time Skeleton */}
                  <div className="w-full flex items-center justify-between py-4">
                    <div className="h-4 w-36 bg-wise-background-neutral rounded animate-pulse"></div>
                    <div className="h-8 w-20 bg-wise-background-neutral rounded-full animate-pulse"></div>
                  </div>
                </>
              ) : reviewDetailsLoaded ? (
                /* Loaded State */
                <>
              {/* Fees */}
              {isSameCurrency ? (
                // New animated toggle version for domestic transfers
                <div className="w-full py-4">
                  {/* Primary label row with toggle */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center">
                      <div className="relative inline-block overflow-hidden" style={{ width: '110px', height: '20px' }}>
                        <AnimatePresence mode="popLayout" initial={false}>
                          <motion.p
                            key={feeIncluded ? 'included' : 'excluded'}
                            initial={{ y: labelAnimationDirection === 'down' ? -20 : 20 }}
                            animate={{ y: 0 }}
                            exit={{ y: labelAnimationDirection === 'down' ? 20 : -20 }}
                            transition={{ duration: 0.2, ease: [0.4, 0, 0.2, 1] }}
                            className="text-sm font-semibold absolute top-0 left-0"
                            style={{ color: '#454745', width: '100px' }}
                          >
                            {feeIncluded ? 'Fees included' : 'Fees excluded'}
                          </motion.p>
                        </AnimatePresence>
                      </div>
                      <FeeToggleIcon onClick={() => {
                        setFeeIncluded(!feeIncluded);
                        setLabelAnimationDirection(labelAnimationDirection === 'down' ? 'up' : 'down');
                      }} />
                    </div>

                    <button
                      onClick={() => setShowFeesModal(true)}
                      className="flex items-center"
                      style={{ gap: '4px' }}
                    >
                      <span className="text-sm font-semibold" style={{ color: '#163300' }}>
                        {fee.toFixed(2)} {fromCurrency}
                      </span>
                      <ChevronRight className="h-5 w-5" style={{ color: '#163300' }} />
                    </button>
                  </div>

                  {/* Secondary information row with animated amounts */}
                  <div className="flex items-center justify-between">
                    <p className="text-xs" style={{ color: '#6F7873' }}>
                      {secondaryLabel}
                    </p>

                    <div className="flex items-center" style={{ gap: '4px' }}>
                      <span className="text-xs" style={{ color: '#6F7873' }}>
                        {animatedSecondaryAmount.toFixed(2)} {fromCurrency}
                      </span>
                      <div style={{ width: '20px' }}></div>
                    </div>
                  </div>
                </div>
              ) : (
                // Original static version for cross-currency transfers
                <button
                  onClick={() => setShowFeesModal(true)}
                  className="w-full flex items-center justify-between py-4"
                >
                  <p className="text-sm font-semibold" style={{ color: '#454745' }}>Fees included</p>
                  <div className="flex items-center" style={{ gap: '4px' }}>
                    <span className="text-sm font-semibold" style={{ color: '#163300' }}>
                      {fee.toFixed(2)} {fromCurrency}
                    </span>
                    <ChevronRight className="h-5 w-5" style={{ color: '#163300' }} />
                  </div>
                </button>
              )}

              {/* Arrival Time */}
              <div className="w-full flex items-center justify-between py-4">
                <p className="text-sm font-semibold" style={{ color: '#454745' }}>Arrives in seconds</p>
                <Button variant="neutral" size="small" onClick={() => setShowScheduleModal(true)}>
                  <span style={{ color: '#163300' }}>Schedule</span>
                </Button>
              </div>

                  {/* Reference */}
                  <div className="py-4">
                    {referenceText ? (
                      <button
                        onClick={() => {
                          setEditingReference(1);
                          setShowKeyboard(false);
                          setShowAlphaKeyboard(true);
                          // Reset second reference field if it's empty
                          if (!referenceText2) {
                            setShowSecondReference(false);
                          }
                        }}
                        className="text-left w-full flex items-center justify-between group"
                      >
                        <p className="text-sm font-semibold" style={{ color: '#454745' }}>{referenceText2 ? 'References' : 'Reference'}</p>
                        <div className="flex items-center" style={{ gap: '4px' }}>
                          <p className="text-sm font-semibold" style={{ color: '#163300' }}>
                            {referenceText2 ? `${referenceText}, ${referenceText2}` : referenceText}
                          </p>
                          <svg
                            width="20"
                            height="20"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#163300"
                            strokeWidth="2"
                            className="flex-shrink-0"
                          >
                            <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
                          </svg>
                        </div>
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          setEditingReference(1);
                          setShowReferenceInput(true);
                          setShowKeyboard(false);
                          setShowAlphaKeyboard(true);
                          // Reset second reference field if it's empty
                          if (!referenceText2) {
                            setShowSecondReference(false);
                          }
                        }}
                        className="text-sm font-semibold text-wise-content-secondary underline"
                      >
                        Add a reference
                      </button>
                    )}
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
            className="absolute bottom-0 left-0 right-0 z-50 pb-8"
            style={{
              backgroundColor: '#D1D5DB',
              boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.1)'
            }}
          >
            {/* Hide Button */}
            <div className="flex justify-end px-3 pt-2 pb-3">
              <button
                onClick={() => setShowKeyboard(false)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-white rounded-full text-wise-content-primary font-semibold text-base hover:bg-gray-50 transition-colors shadow-sm"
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

      {/* Alphabetic Keyboard with Reference Input */}
      <AnimatePresence>
        {showAlphaKeyboard && (
          <>
            {/* Backdrop Blur Overlay */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="absolute inset-0 z-40"
              style={{
                backdropFilter: 'blur(8px)',
                WebkitBackdropFilter: 'blur(8px)',
                backgroundColor: 'rgba(255, 255, 255, 0.3)'
              }}
            />

            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              className="fixed bottom-0 left-0 right-0 pb-8 z-50"
              style={{
                backgroundColor: '#D1D5DB',
                boxShadow: '0 -4px 20px rgba(0, 0, 0, 0.1)',
                borderTopLeftRadius: '24px',
                borderTopRightRadius: '24px'
              }}
            >
            {/* Reference Input - Above Keyboard */}
            <div className="bg-wise-background-screen px-4 pt-6 pb-3" style={{
              borderTopLeftRadius: '24px',
              borderTopRightRadius: '24px',
              textAlign: 'left'
            }}>
              {/* First Reference Field */}
              <label className="text-sm text-wise-content-secondary mb-2 block" style={{ textAlign: 'left' }}>Reference</label>
              <div className="relative pb-2">
                <div
                  className="relative"
                  style={{ minHeight: '24px', textAlign: 'left' }}
                  onClick={() => setEditingReference(1)}
                >
                  {/* Hidden span for measuring text width */}
                  <span
                    ref={textMeasureRef}
                    className="invisible absolute"
                    style={{ fontSize: '16px', whiteSpace: 'pre' }}
                  >
                    {referenceText}
                  </span>

                  {/* Custom Blinking Cursor */}
                  {editingReference === 1 && (
                    <span
                      className="inline-block bg-wise-content-secondary absolute left-0"
                      style={{
                        width: '1px',
                        height: '20px',
                        animation: 'blink 1s infinite',
                        transform: referenceText ? `translateX(${cursorPosition}px)` : 'translateX(0)'
                      }}
                    />
                  )}
                  {!referenceText && (
                    <span className="text-gray-300" style={{ fontSize: '16px', paddingLeft: '4px' }}>
                      EG Invoice
                    </span>
                  )}
                  {referenceText && (
                    <span className="text-wise-content-primary" style={{ fontSize: '16px' }}>
                      {referenceText}
                    </span>
                  )}
                </div>
                <div className="border-b border-wise-border-neutral mt-1" />
                {referenceText.length > 0 && (
                  <button
                    onClick={() => setReferenceText('')}
                    className="absolute top-0 right-12 p-1 hover:bg-gray-100 rounded-full transition-colors"
                  >
                    <X className="h-4 w-4 text-wise-content-tertiary" />
                  </button>
                )}
                <div className="absolute top-1 right-0 text-xs text-wise-content-tertiary">
                  {referenceText.length}/35
                </div>
              </div>

              {/* Quick Action Pills OR Add Additional Reference Link */}
              {!referenceText ? (
                // Show pills when no text entered yet
                <div className="mt-3 pb-1 overflow-x-auto no-scrollbar" style={{ minHeight: '38px' }}>
                  <div className="flex gap-2">
                    {['Rent', 'Invoice', 'Groceries', 'Utilities', 'Gift', 'Payment'].map((quickRef) => (
                      <button
                        key={quickRef}
                        onClick={() => {
                          setReferenceText(quickRef);
                          setEditingReference(1);
                        }}
                        className="px-3 py-1.5 bg-wise-interactive-neutral-grey-mid hover:bg-wise-interactive-neutral-grey-dark rounded-full text-sm font-medium text-wise-content-secondary whitespace-nowrap transition-colors flex-shrink-0"
                      >
                        {quickRef}
                      </button>
                    ))}
                  </div>
                </div>
              ) : !showSecondReference ? (
                // Show "Add second reference" link when first reference has text and second hasn't been shown
                <div className="mt-3 pb-1" style={{ minHeight: '38px', display: 'flex', alignItems: 'center' }}>
                  <button
                    onClick={() => {
                      setShowSecondReference(true);
                      setEditingReference(2);
                    }}
                    className="text-sm font-semibold text-wise-content-secondary underline"
                  >
                    Add second reference
                  </button>
                </div>
              ) : null}

              {/* Second Reference Field - Only show when enabled */}
              {showSecondReference && (
                <>
                  <label className="text-sm text-wise-content-secondary mb-2 block mt-4" style={{ textAlign: 'left' }}>Second reference</label>
                  <div className="relative pb-2">
                    <div
                      className="relative"
                      style={{ minHeight: '24px', textAlign: 'left' }}
                      onClick={() => setEditingReference(2)}
                    >
                      {/* Hidden span for measuring text width */}
                      <span
                        ref={textMeasureRef2}
                        className="invisible absolute"
                        style={{ fontSize: '16px', whiteSpace: 'pre' }}
                      >
                        {referenceText2}
                      </span>

                      {/* Custom Blinking Cursor */}
                      {editingReference === 2 && (
                        <span
                          className="inline-block bg-wise-content-secondary absolute left-0"
                          style={{
                            width: '1px',
                            height: '20px',
                            animation: 'blink 1s infinite',
                            transform: referenceText2 ? `translateX(${cursorPosition2}px)` : 'translateX(0)'
                          }}
                        />
                      )}
                      {!referenceText2 && (
                        <span className="text-gray-300" style={{ fontSize: '16px', paddingLeft: '4px' }}>
                          EG Invoice
                        </span>
                      )}
                      {referenceText2 && (
                        <span className="text-wise-content-primary" style={{ fontSize: '16px' }}>
                          {referenceText2}
                        </span>
                      )}
                    </div>
                    <div className="border-b border-wise-border-neutral mt-1" />
                    {referenceText2.length > 0 && (
                      <button
                        onClick={() => setReferenceText2('')}
                        className="absolute top-0 right-12 p-1 hover:bg-gray-100 rounded-full transition-colors"
                      >
                        <X className="h-4 w-4 text-wise-content-tertiary" />
                      </button>
                    )}
                    <div className="absolute top-1 right-0 text-xs text-wise-content-tertiary">
                      {referenceText2.length}/35
                    </div>
                  </div>
                </>
              )}
            </div>

            {/* Hide/Done Button */}
            <div className="flex justify-end px-3 pt-2 pb-3">
              <button
                onClick={() => setShowAlphaKeyboard(false)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-full font-semibold text-base transition-colors shadow-sm"
                style={
                  (referenceText || referenceText2)
                    ? {
                        backgroundColor: 'var(--wise-interactive-accent)',
                        color: 'var(--wise-interactive-primary)',
                      }
                    : {
                        backgroundColor: '#FFFFFF',
                        color: 'var(--wise-content-primary)',
                      }
                }
              >
                {(referenceText || referenceText2) ? 'Done' : 'Hide'}
                {!referenceText && (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                    <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                )}
              </button>
            </div>

            {/* Alpha Keyboard */}
            <div className="px-2 space-y-[6px]">
              {/* Row 1 */}
              <div className="flex gap-[6px] justify-center">
                {['Q', 'W', 'E', 'R', 'T', 'Y', 'U', 'I', 'O', 'P'].map((letter) => (
                  <button
                    key={letter}
                    onClick={() => {
                      const currentText = editingReference === 1 ? referenceText : referenceText2;
                      const isFirstLetter = currentText.length === 0 || currentText.slice(-1) === ' ';
                      const charToAdd = isFirstLetter ? letter : letter.toLowerCase();
                      if (editingReference === 1) {
                        const newValue = currentText.length < 35 ? currentText + charToAdd : currentText;
                        setReferenceText(newValue);
                      } else {
                        const newValue = (referenceText2 || '').length < 35 ? (referenceText2 || '') + charToAdd : (referenceText2 || '');
                        setReferenceText2(newValue);
                      }
                    }}
                    className="h-11 flex-1 bg-white rounded-lg flex items-center justify-center text-wise-content-primary font-normal text-lg hover:bg-gray-100 active:bg-gray-200 transition-colors shadow-sm"
                  >
                    {letter}
                  </button>
                ))}
              </div>

              {/* Row 2 */}
              <div className="flex gap-[6px] justify-center px-4">
                {['A', 'S', 'D', 'F', 'G', 'H', 'J', 'K', 'L'].map((letter) => (
                  <button
                    key={letter}
                    onClick={() => {
                      const currentText = editingReference === 1 ? referenceText : referenceText2;
                      const isFirstLetter = currentText.length === 0 || currentText.slice(-1) === ' ';
                      const charToAdd = isFirstLetter ? letter : letter.toLowerCase();
                      if (editingReference === 1) {
                        const newValue = currentText.length < 35 ? currentText + charToAdd : currentText;
                        setReferenceText(newValue);
                      } else {
                        const newValue = (referenceText2 || '').length < 35 ? (referenceText2 || '') + charToAdd : (referenceText2 || '');
                        setReferenceText2(newValue);
                      }
                    }}
                    className="h-11 flex-1 bg-white rounded-lg flex items-center justify-center text-wise-content-primary font-normal text-lg hover:bg-gray-100 active:bg-gray-200 transition-colors shadow-sm"
                  >
                    {letter}
                  </button>
                ))}
              </div>

              {/* Row 3 */}
              <div className="flex gap-[6px] justify-center">
                <button className="h-11 w-12 bg-white rounded-lg flex items-center justify-center text-wise-content-primary font-normal text-lg hover:bg-gray-100 active:bg-gray-200 transition-colors shadow-sm">
                  ↑
                </button>
                {['Z', 'X', 'C', 'V', 'B', 'N', 'M'].map((letter) => (
                  <button
                    key={letter}
                    onClick={() => {
                      const currentText = editingReference === 1 ? referenceText : referenceText2;
                      const isFirstLetter = currentText.length === 0 || currentText.slice(-1) === ' ';
                      const charToAdd = isFirstLetter ? letter : letter.toLowerCase();
                      if (editingReference === 1) {
                        const newValue = currentText.length < 35 ? currentText + charToAdd : currentText;
                        setReferenceText(newValue);
                      } else {
                        const newValue = (referenceText2 || '').length < 35 ? (referenceText2 || '') + charToAdd : (referenceText2 || '');
                        setReferenceText2(newValue);
                      }
                    }}
                    className="h-11 flex-1 bg-white rounded-lg flex items-center justify-center text-wise-content-primary font-normal text-lg hover:bg-gray-100 active:bg-gray-200 transition-colors shadow-sm"
                  >
                    {letter}
                  </button>
                ))}
                <button
                  onClick={() => {
                    if (editingReference === 1) {
                      setReferenceText(referenceText.slice(0, -1));
                    } else {
                      setReferenceText2((referenceText2 || '').slice(0, -1));
                    }
                  }}
                  className="h-11 w-12 bg-white rounded-lg flex items-center justify-center text-wise-content-primary hover:bg-gray-100 active:bg-gray-200 transition-colors shadow-sm"
                >
                  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                    <path d="M21 4H8l-7 8 7 8h13a2 2 0 002-2V6a2 2 0 00-2-2z" strokeLinecap="round" strokeLinejoin="round" />
                    <line x1="18" y1="9" x2="12" y2="15" strokeLinecap="round" strokeLinejoin="round" />
                    <line x1="12" y1="9" x2="18" y2="15" strokeLinecap="round" strokeLinejoin="round" />
                  </svg>
                </button>
              </div>

              {/* Row 4 - Space Bar */}
              <div className="flex gap-[6px] justify-center">
                <button className="h-11 w-16 bg-white rounded-lg flex items-center justify-center text-wise-content-primary font-normal text-sm hover:bg-gray-100 active:bg-gray-200 transition-colors shadow-sm">
                  123
                </button>
                <button
                  onClick={() => {
                    if (editingReference === 1) {
                      const newValue = referenceText.length < 35 ? referenceText + ' ' : referenceText;
                      setReferenceText(newValue);
                    } else {
                      const newValue = (referenceText2 || '').length < 35 ? (referenceText2 || '') + ' ' : (referenceText2 || '');
                      setReferenceText2(newValue);
                    }
                  }}
                  className="h-11 flex-1 bg-white rounded-lg flex items-center justify-center text-wise-content-primary font-normal text-sm hover:bg-gray-100 active:bg-gray-200 transition-colors shadow-sm"
                >
                  space
                </button>
                <button className="h-11 w-16 bg-white rounded-lg flex items-center justify-center text-wise-content-primary font-normal text-sm hover:bg-gray-100 active:bg-gray-200 transition-colors shadow-sm">
                  return
                </button>
              </div>
            </div>
          </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Final Continue Button - Shows when keyboard is hidden */}
      {!showKeyboard && !showAlphaKeyboard && (
        <div className="px-4 pb-6 flex-shrink-0">
          <Button
            variant="primary"
            size="large"
            onClick={() => onContinue(quote)}
            disabled={!hasValidAmount}
            className="w-full"
          >
            {newCustomerMode ? 'Add recipient' : 'Continue'}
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
                  <span className="text-wise-content-secondary">From</span>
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

      {/* Payment Method Selector Modal */}
      {showPaymentMethodSelector && (
        <PaymentMethodSelector
          selectedMethodId={newCustomerMode ? selectedNewCustomerPaymentMethodId : (parseFloat(fromAmount) > 0 ? selectedPaymentMethodId : '')}
          currency={fromCurrency}
          mode={newCustomerMode ? 'new-customer' : 'standard'}
          amount={parseFloat(fromAmount) || 0}
          onSelect={(methodId) => {
            console.log('Manual selection:', methodId);
            if (newCustomerMode) {
              setSelectedNewCustomerPaymentMethodId(methodId);
              setHasManualSelection(true);
            } else {
              onPaymentMethodChange(methodId);
              setHasManualSelection(true); // Mark as manually selected
              setShowPaymentMethod(true); // Show payment method immediately
              console.log('Set hasManualSelection=true, showPaymentMethod=true');
            }
            setShowPaymentMethodSelector(false);
          }}
          onCurrencyChange={(newCurrency) => {
            console.log('Currency change in new customer mode:', newCurrency);
            onFromCurrencyChange(newCurrency);
          }}
          onClose={() => setShowPaymentMethodSelector(false)}
        />
      )}

      {/* Recipient Details Modal */}
      <AnimatePresence>
        {showRecipientDetailsModal && recipient && (
          <motion.div
            className="absolute inset-0 bg-black bg-opacity-40 flex items-end z-50"
            onClick={() => setShowRecipientDetailsModal(false)}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
          >
            <motion.div
              className="bg-white w-full rounded-t-3xl px-6 py-8 max-h-[80vh] overflow-y-auto relative"
              onClick={(e) => e.stopPropagation()}
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            >
            {/* Close Button */}
            <div className="absolute top-4 left-4">
              <Button variant="neutral-grey" size="large" iconOnly onClick={() => setShowRecipientDetailsModal(false)}>
                <X className="h-6 w-6" />
              </Button>
            </div>

            {/* Recipient Info - Centered */}
            <div className="flex flex-col items-center mb-6">
              {recipient.avatar ? (
                <div className="w-16 h-16 rounded-full overflow-hidden bg-wise-background-neutral mb-3">
                  <Image
                    src={recipient.avatar}
                    alt={recipient.name}
                    width={64}
                    height={64}
                    className="object-cover"
                  />
                </div>
              ) : (
                <div className="w-16 h-16 rounded-full bg-wise-background-neutral flex items-center justify-center mb-3">
                  <span className="text-2xl font-semibold text-wise-content-primary">
                    {recipient.initials || recipient.name.substring(0, 2).toUpperCase()}
                  </span>
                </div>
              )}
              <h3 className="text-lg font-semibold text-wise-content-primary text-center">{recipient.name}</h3>
              <p className="text-sm text-wise-content-tertiary text-center">{recipient.type === 'business' ? 'Business' : 'Personal'}</p>
            </div>

            {/* Divider */}
            <div className="border-t border-wise-border-neutral mb-6"></div>

            {/* Details List */}
            <div className="space-y-4">
              {recipient.bankName && (
                <div className="flex justify-between py-3">
                  <span className="text-sm text-wise-content-secondary">Bank</span>
                  <span className="text-sm font-semibold text-wise-content-primary">{recipient.bankName}</span>
                </div>
              )}

              {recipient.accountNumber && (
                <div className="flex justify-between py-3">
                  <span className="text-sm text-wise-content-secondary">Account number</span>
                  <span className="text-sm font-semibold text-wise-content-primary">••••{recipient.accountNumber.slice(-4)}</span>
                </div>
              )}

              {recipient.handle && (
                <div className="flex justify-between py-3">
                  <span className="text-sm text-wise-content-secondary">Wise tag</span>
                  <span className="text-sm font-semibold text-wise-content-primary">{recipient.handle}</span>
                </div>
              )}

              {recipient.email && (
                <div className="flex justify-between py-3">
                  <span className="text-sm text-wise-content-secondary">Email</span>
                  <span className="text-sm font-semibold text-wise-content-primary">{recipient.email}</span>
                </div>
              )}

              {recipient.phone && (
                <div className="flex justify-between py-3">
                  <span className="text-sm text-wise-content-secondary">Phone</span>
                  <span className="text-sm font-semibold text-wise-content-primary">{recipient.phone}</span>
                </div>
              )}

              {recipient.address && (
                <div className="flex justify-between py-3">
                  <span className="text-sm text-wise-content-secondary">Address</span>
                  <span className="text-sm font-semibold text-wise-content-primary text-right">{recipient.address}</span>
                </div>
              )}

              {recipient.defaultCurrency && (
                <div className="flex justify-between py-3">
                  <span className="text-sm text-wise-content-secondary">Currency</span>
                  <span className="text-sm font-semibold text-wise-content-primary">{recipient.defaultCurrency}</span>
                </div>
              )}
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
