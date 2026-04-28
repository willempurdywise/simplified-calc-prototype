import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { ArrowLeft, Lock, ChevronRight, ChevronDown, X, Landmark, Building2, CreditCard, PiggyBank } from 'lucide-react';
import Button from '@/app/components/Button';
import { RecipientProfile, isWiseRecipient } from '@/app/utils/recipientData';
import Image from 'next/image';
import { createQuote, WiseQuote, formatAmount } from '@/app/utils/wiseApiService';
import { PaymentMethodSelector } from '@/app/components/PaymentMethodSelector';
import { CurrencySelector } from '@/app/components/CurrencySelector';
import { getPaymentMethodById } from '@/app/utils/paymentMethodData';
import { getDefaultPaymentMethod, WISE_BALANCES } from '@/app/utils/paymentMethodSelection';
import { getDefaultNewCustomerPaymentMethod, calculateNewCustomerFee, formatDeliveryTime, getAllNewCustomerPaymentMethods } from '@/app/utils/newCustomerPaymentRules';
import AlertMessage from '@/app/components/AlertMessage';
import { Toast } from '@/app/components/Toast';
import InfoPrompt from './InfoPrompt';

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
  onToCurrencyChange?: (currency: string) => void;
  onPaymentMethodChange: (methodId: string) => void;
  onContinue: (quote: WiseQuote | null) => void;
  onBack: () => void;
  // Optional props for visualization/demo purposes
  initialShowKeyboard?: boolean;
  initialReviewDetailsLoaded?: boolean;
  initialShowRecipientDetails?: boolean;
  initialShowAlphaKeyboard?: boolean;
  newCustomerMode?: boolean; // Show generic payment methods without bank details
  skipTooltips?: boolean; // Skip first-time tooltips for demo purposes
  onAddRecipient?: (fee: number) => void; // Callback for adding a new recipient
  onSelectRecipientCurrency?: (context: 'from' | 'to') => void; // Callback for selecting recipient currency (new customer)
  // Reference props (optional, for external state management)
  referenceText?: string;
  referenceText2?: string;
  onReferenceTextChange?: (value: string) => void;
  onReferenceText2Change?: (value: string) => void;
  onOtherCurrencyClick?: () => void; // Callback when "Other" currency pill is clicked in existing customer flow
  selectedCurrencyFromSelector?: string; // Currency selected from the currency selector overlay
  shouldReopenPaymentSelector?: boolean; // Flag to reopen payment selector after currency change
  onPaymentSelectorReopened?: () => void; // Callback when payment selector is reopened
  selectedCountry?: { code: string; name: string; flag: string; currency: string } | null; // Selected country for new customer mode
  autoPopulatePaymentMethod?: boolean; // Feature flag: if false, show currency-only pill at amount 0 (existing customer)
  newCustomerOption?: 1 | 2; // Option 1: current flow, Option 2: from pill at 0 opens currency selector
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
  onPaymentMethodChange,
  onContinue,
  onBack,
  initialShowKeyboard = true,
  initialReviewDetailsLoaded = false,
  initialShowRecipientDetails = false,
  initialShowAlphaKeyboard = false,
  newCustomerMode = false,
  skipTooltips = false,
  onAddRecipient,
  referenceText: externalReferenceText,
  onSelectRecipientCurrency,
  referenceText2: externalReferenceText2,
  onReferenceTextChange,
  onReferenceText2Change,
  onOtherCurrencyClick,
  selectedCurrencyFromSelector,
  shouldReopenPaymentSelector,
  onPaymentSelectorReopened,
  selectedCountry,
  autoPopulatePaymentMethod = false,
  newCustomerOption = 1,
}: CalculatorReviewViewProps) {
  const [focusedInput, setFocusedInput] = useState<'from' | 'to'>('from');
  const [quote, setQuote] = useState<WiseQuote | null>(null);
  const [isLoadingQuote, setIsLoadingQuote] = useState(false);
  const [isLoadingReviewDetails, setIsLoadingReviewDetails] = useState(false);
  const [reviewDetailsLoaded, setReviewDetailsLoaded] = useState(initialReviewDetailsLoaded);
  const [showKeyboard, setShowKeyboard] = useState(initialShowKeyboard);
  const [showFeesModal, setShowFeesModal] = useState(false);
  const [showPaymentMethodSelector, setShowPaymentMethodSelector] = useState(false);
  const [showCurrencySelector, setShowCurrencySelector] = useState(false);
  const [cameFromOtherTab, setCameFromOtherTab] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [showRecipientDetailsModal, setShowRecipientDetailsModal] = useState(initialShowRecipientDetails);
  const [showFirstTimeTooltip, setShowFirstTimeTooltip] = useState(false);
  const [hasSeenTooltip, setHasSeenTooltip] = useState(false);
  const [showExistingCustomerTooltip, setShowExistingCustomerTooltip] = useState(false);
  const [hasSeenExistingCustomerTooltip, setHasSeenExistingCustomerTooltip] = useState(false);
  const paymentMethodRef = useRef<HTMLButtonElement>(null);
  const fromInputRef = useRef<HTMLDivElement>(null);
  const toInputRef = useRef<HTMLDivElement>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  // Use external state if provided, otherwise use internal state
  const [internalReferenceText, setInternalReferenceText] = useState('');
  const [internalReferenceText2, setInternalReferenceText2] = useState('');
  const referenceText = externalReferenceText !== undefined ? externalReferenceText : internalReferenceText;
  const referenceText2 = externalReferenceText2 !== undefined ? externalReferenceText2 : internalReferenceText2;
  const setReferenceText = onReferenceTextChange || setInternalReferenceText;
  const setReferenceText2 = onReferenceText2Change || setInternalReferenceText2;
  const [showSecondReference, setShowSecondReference] = useState(false);
  const [showAlphaKeyboard, setShowAlphaKeyboard] = useState(initialShowAlphaKeyboard);
  const [showRateGuarantee, setShowRateGuarantee] = useState(false);
  const [editingReference, setEditingReference] = useState<1 | 2>(1);
  const referenceInputRef = useRef<HTMLInputElement>(null);
  const textMeasureRef = useRef<HTMLSpanElement>(null);
  const textMeasureRef2 = useRef<HTMLSpanElement>(null);
  const [cursorPosition, setCursorPosition] = useState(0);
  const [cursorPosition2, setCursorPosition2] = useState(0);

  // Payment method switch notification state
  const [showPaymentSwitchNotification, setShowPaymentSwitchNotification] = useState(false);
  const [paymentSwitchMessage, setPaymentSwitchMessage] = useState('');
  const [paymentSwitchVariant, setPaymentSwitchVariant] = useState<'neutral' | 'positive' | 'warning'>('positive');

  // Currency info prompt state (new customer flow - hidden when amount inputs are active)
  const [showCurrencyInfoPrompt, setShowCurrencyInfoPrompt] = useState(true);

  // Bank transfer info prompt state (new customer flow - shown when amount entered)
  const [showBankTransferInfoPrompt, setShowBankTransferInfoPrompt] = useState(false);
  const [bankTransferInfoMessage, setBankTransferInfoMessage] = useState("Bank transfer is the cheapest option. Other methods available.");

  // Cheaper payment method suggestion banner state
  const [showCheaperMethodBanner, setShowCheaperMethodBanner] = useState(false);


  // Track the 'to' currency set by country selection to detect manual changes
  const initialToCurrency = useRef(toCurrency);

  // Re-show currency info prompt when a new country is selected
  useEffect(() => {
    if (selectedCountry) {
      setShowCurrencyInfoPrompt(true);
      initialToCurrency.current = toCurrency;
    }
  }, [selectedCountry?.code]);

  // Hide currency info prompt when user changes the 'to' currency
  useEffect(() => {
    if (toCurrency !== initialToCurrency.current) {
      setShowCurrencyInfoPrompt(false);
    }
  }, [toCurrency]);

  // Hide currency info prompt when user starts entering an amount
  useEffect(() => {
    if (parseFloat(fromAmount) > 0 || parseFloat(toAmount) > 0) {
      setShowCurrencyInfoPrompt(false);
    }
  }, [fromAmount, toAmount]);

  // Toast state
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState('');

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

  // Auto-toggle between rate and "Rate guaranteed" every 3 seconds
  useEffect(() => {
    if (isSameCurrency) return; // Don't toggle for same-currency

    const interval = setInterval(() => {
      setShowRateGuarantee((prev) => !prev);
    }, 4000); // Toggle every 4 seconds (slower for smoother feel)

    return () => clearInterval(interval);
  }, [isSameCurrency]);

  // Track if user has manually selected a payment method
  const [hasManualSelection, setHasManualSelection] = useState(false);
  const previousCurrencyRef = useRef<string>(fromCurrency);
  const previousPaymentMethodRef = useRef<string>(selectedPaymentMethodId);

  // Store latest callback refs to avoid stale closures
  const onFromAmountChangeRef = useRef(onFromAmountChange);
  const onToAmountChangeRef = useRef(onToAmountChange);

  useEffect(() => {
    onFromAmountChangeRef.current = onFromAmountChange;
    onToAmountChangeRef.current = onToAmountChange;
  });
  const currencyChangeFromPaymentMethodRef = useRef(false);
  const isSwitchingFromSameToCross = useRef(false);
  const isReturningFromEnterAmount = useRef(false);

  // Track payment method loading state
  const [isPaymentMethodLoading, setIsPaymentMethodLoading] = useState(false);
  // Show payment method - for existing customers at amount=0, show default Wise Main
  const [showPaymentMethod, setShowPaymentMethod] = useState(!newCustomerMode);

  // Track new customer payment method selection
  const [selectedNewCustomerPaymentMethodId, setSelectedNewCustomerPaymentMethodId] = useState<string>('');

  // Track if user can select currency (when amount is 0 for existing customers)
  const [canSelectCurrency, setCanSelectCurrency] = useState(false);

  // Track skeleton loading state for payment method name
  const [showPaymentMethodSkeleton, setShowPaymentMethodSkeleton] = useState(false);

  // Track if amount is zero to show different payment selector
  const isAmountZero = parseFloat(fromAmount) === 0;

  // Get current payment method details
  const selectedPaymentMethod = getPaymentMethodById(selectedPaymentMethodId);

  // Get new customer payment method info
  const amount = parseFloat(fromAmount) || 0;

  // In new customer mode, get the method details for the selected payment method ID
  const selectedNewCustomerMethod = newCustomerMode && selectedNewCustomerPaymentMethodId
    ? getAllNewCustomerPaymentMethods(fromCurrency).find(m => m.id === selectedNewCustomerPaymentMethodId)
    : null;

  // Display name mapping for new customer payment methods
  const newCustomerPaymentMethodNames: Record<string, string> = {
    'bank_transfer': 'Bank transfer',
    'debit_card': 'Debit card',
    'credit_card': 'Credit card',
    'swift_transfer': 'Swift transfer',
    'wire': 'Wire transfer',
  };

  // Fixed fee mapping for new customer payment methods (matches payment method selector)
  const newCustomerPaymentMethodFees: Record<string, number> = {
    'bank_transfer': 1.42,
    'debit_card': 2.42,
    'credit_card': 3.42,
    'swift_transfer': 4.42,
  };

  // In new customer mode, show generic payment method name and calculate fees from rules
  const paymentMethodName = newCustomerMode && selectedNewCustomerPaymentMethodId && parseFloat(fromAmount) > 0
    ? (newCustomerPaymentMethodNames[selectedNewCustomerPaymentMethodId] || selectedNewCustomerMethod?.name || 'Select method')
    : newCustomerMode
    ? 'Select method'
    : (selectedPaymentMethod?.bankName || selectedPaymentMethod?.paymentMethodName || 'Select method');

  const exchangeRate = quote?.rate || 1.3594;

  // Calculate fee based on payment method and currency
  let fee: number;

  const isWiseAccount = selectedPaymentMethod?.type === 'wise';
  const isWiseRecipientTransfer = recipient && isWiseRecipient(recipient);

  // Special rule: Wise account to Wise recipient is always free (any currency)
  if (isWiseAccount && isWiseRecipientTransfer) {
    fee = 0;
  }
  // For same-currency transfers, check payment method type
  else if (isSameCurrency) {
    if (fromCurrency === 'GBP' && toCurrency === 'GBP') {
      // GBP -> GBP: zero fees for Wise account only
      fee = isWiseAccount ? 0 : (quote?.fee || 1.44);
    } else if (fromCurrency === 'USD' && toCurrency === 'USD') {
      // USD -> USD: zero fees for Wise account only
      fee = isWiseAccount ? 0 : (quote?.fee || 1.44);
    } else {
      // Other same-currency transfers: zero fees for Wise account
      fee = isWiseAccount ? 0 : (quote?.fee || 1.44);
    }
  } else if (newCustomerMode && selectedNewCustomerPaymentMethodId && parseFloat(fromAmount) > 0 && amount > 0) {
    // New customer mode: use fixed fees matching the payment method selector
    fee = newCustomerPaymentMethodFees[selectedNewCustomerPaymentMethodId] ?? 1.42;
  } else {
    // Cross-currency transfers: standard fee
    fee = quote?.fee || 1.44;
  }

  const estimatedDelivery = newCustomerMode && selectedNewCustomerMethod && parseFloat(fromAmount) > 0
    ? formatDeliveryTime(selectedNewCustomerMethod.deliveryTime)
    : (quote?.deliveryEstimate || 'in 10 hours');


  // Helper function to get full bank name from truncated version
  const getFullBankName = (truncatedName: string | undefined): string => {
    if (!truncatedName) return '';
    
    const bankNameMap: Record<string, string> = {
      'JP Morgan Ch...': 'JP Morgan Chase',
      'Monzo Bank L..': 'Monzo Bank',
      'Intesa Sanpa..': 'Intesa Sanpaolo',
      'Banco Santand..': 'Banco Santander',
      'Bank of Amer..': 'Bank of America',
      'Bank of Irel..': 'Bank of Ireland',
      'HSBC Hong Ko..': 'HSBC Hong Kong',
      'NatWest Ban..': 'NatWest Bank',
      'UBS Switzerl..': 'UBS Switzerland',
    };
    
    return bankNameMap[truncatedName] || truncatedName;
  };


  // Helper function to get payment type icon for new customer mode
  const getNewCustomerPaymentIcon = (methodName: string) => {
    const nameLower = methodName.toLowerCase();

    if (nameLower.includes('card') || nameLower.includes('debit') || nameLower.includes('credit')) {
      return <CreditCard className="h-4 w-4 text-wise-content-primary" />;
    }

    if (nameLower.includes('swift')) {
      return (
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-wise-content-primary">
          <circle cx="12" cy="12" r="10"/>
          <line x1="2" y1="12" x2="22" y2="12"/>
          <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
        </svg>
      );
    }

    // Default to bank transfer icon
    return <Image src="/icons/bank-transfer.svg" alt="Bank transfer" width={16} height={16} />;
  };

  // Helper function to get payment method icon for existing customer mode (matches PaymentMethodSelector logic)
  const getPaymentMethodIcon = (methodName: string) => {
    const nameLower = methodName.toLowerCase();

    if (nameLower.includes('apple')) {
      return (
        <Image
          src="/apple-pay.svg"
          alt="Apple Pay"
          width={16}
          height={16}
          className="object-contain"
        />
      );
    }

    if (nameLower.includes('card') || nameLower.includes('debit') || nameLower.includes('credit')) {
      return <CreditCard className="h-3 w-3 text-wise-content-primary" />;
    }

    // Default to bank/building icon for bank transfers
    return <Building2 className="h-3 w-3 text-wise-content-primary" />;
  };

  // Helper function to check if there's a cheaper payment method available
  const checkForCheaperMethod = (selectedMethodId: string, currency: string, amount: number): boolean => {
    const selectedMethod = getPaymentMethodById(selectedMethodId);
    if (!selectedMethod) return false;

    // Get the fee for the selected method
    const selectedFee = selectedMethod.fee || selectedMethod.fees?.[currency];
    if (!selectedFee) return false;

    // Parse the fee amount (e.g., "6.00 USD" -> 6.00)
    const selectedFeeMatch = selectedFee.match(/^([\d,]+\.?\d*)/);
    if (!selectedFeeMatch) return false;
    const selectedFeeAmount = parseFloat(selectedFeeMatch[1].replace(/,/g, ''));

    // Get the default (cheapest) payment method for this currency and amount
    const defaultMethodId = getDefaultPaymentMethod(currency, amount);
    if (!defaultMethodId || defaultMethodId === selectedMethodId) return false;

    const defaultMethod = getPaymentMethodById(defaultMethodId);
    if (!defaultMethod) return false;

    // Get the fee for the default method
    const defaultFee = defaultMethod.fee || defaultMethod.fees?.[currency];
    if (!defaultFee) return false;

    const defaultFeeMatch = defaultFee.match(/^([\d,]+\.?\d*)/);
    if (!defaultFeeMatch) return false;
    const defaultFeeAmount = parseFloat(defaultFeeMatch[1].replace(/,/g, ''));

    // Return true if the default method is cheaper
    return defaultFeeAmount < selectedFeeAmount;
  };

  // Show tooltip for existing customers on mount (when payment method is pre-populated)
  useEffect(() => {
    if (!newCustomerMode && showPaymentMethod && !hasSeenExistingCustomerTooltip && !skipTooltips) {
      const timer = setTimeout(() => {
        setShowExistingCustomerTooltip(true);
      }, 1000); // Show after 1 second delay when component mounts with payment method visible
      return () => clearTimeout(timer);
    }
  }, [newCustomerMode, showPaymentMethod, hasSeenExistingCustomerTooltip, skipTooltips]);

  // Scroll to top when keyboard opens, or scroll up 100px for 'to' input on cross-currency
  useEffect(() => {
    if (showKeyboard && scrollContainerRef.current) {
      const timer = setTimeout(() => {
        const container = scrollContainerRef.current;

        if (container) {
          // For cross-currency 'to' input on small screens, scroll up 32px
          if (!isSameCurrency && focusedInput === 'to' && window.innerHeight < 800) {
            container.scrollTo({
              top: 32,
              behavior: 'smooth'
            });
          } else {
            // Otherwise scroll to top
            container.scrollTo({
              top: 0,
              behavior: 'smooth'
            });
          }
        }
      }, 200); // Delay to ensure spacer is rendered
      return () => clearTimeout(timer);
    }
  }, [showKeyboard, focusedInput, isSameCurrency]);

  // Reopen payment selector after currency selection from "Other"
  useEffect(() => {
    if (shouldReopenPaymentSelector) {
      const timer = setTimeout(() => {
        setShowPaymentMethodSelector(true);
        onPaymentSelectorReopened?.();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [shouldReopenPaymentSelector, onPaymentSelectorReopened]);



  // Tooltip logic removed from mount - it now only appears after first auto-selection of payment method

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

    // For same-currency Wise transfers, the payment method will be shown via the normal flow
    // (removed immediate showPaymentMethod(true) to allow skeleton animation)
  }, [fromCurrency, toCurrency, selectedPaymentMethodId, focusedInput, toAmount, isSameCurrency]);

  // Update fromCurrency when payment method changes to a different currency
  // Only do this for manual selections to avoid loops with auto-selection
  // Skip for multi-currency external methods where currency was already set
  useEffect(() => {
    if (!hasManualSelection) {
      return; // Skip if this was an auto-selection
    }

    const currentMethod = getPaymentMethodById(selectedPaymentMethodId);
    if (currentMethod && currentMethod.currencies.length > 0) {
      // For multi-currency methods (like cards), only update currency if it's a single-currency method
      // or if the current fromCurrency is not in the method's supported currencies
      const isMultiCurrency = currentMethod.currencies.length > 1;
      const currentCurrencySupported = currentMethod.currencies.includes(fromCurrency);

      // Skip currency update for multi-currency methods if current currency is already supported
      if (isMultiCurrency && currentCurrencySupported) {
        console.log('Multi-currency method with supported currency - skipping auto currency change');
        return;
      }

      const paymentMethodCurrency = currentMethod.currencies[0];
      if (paymentMethodCurrency !== fromCurrency) {
        // Payment method is in a different currency, update fromCurrency
        currencyChangeFromPaymentMethodRef.current = true;
        onFromCurrencyChange(paymentMethodCurrency);
      }
    }
  }, [selectedPaymentMethodId, onFromCurrencyChange, fromCurrency, hasManualSelection]);

  // Unified function to change payment method with skeleton animation
  const changePaymentMethodWithAnimation = (
    newMethodId: string,
    options: {
      isManualSelection?: boolean;
      showNotification?: boolean;
      notificationVariant?: 'positive' | 'neutral';
      notificationMessage?: string;
    } = {}
  ) => {
    const { isManualSelection = false, showNotification = false, notificationVariant = 'positive', notificationMessage = 'Payment method updated' } = options;

    console.log('changePaymentMethodWithAnimation:', { newMethodId, isManualSelection, showNotification });

    // Show skeleton loading state
    setIsPaymentMethodLoading(true);
    setShowPaymentMethod(false);
    setShowPaymentMethodSkeleton(true);

    // After 2 seconds, update the payment method
    setTimeout(() => {
      onPaymentMethodChange(newMethodId);

      if (isManualSelection) {
        setHasManualSelection(true);
      }

      if (showNotification) {
        // Show inline notification (stays until user dismisses)
        setPaymentSwitchMessage(notificationMessage);
        setPaymentSwitchVariant(notificationVariant);
        setShowPaymentSwitchNotification(true);
      }

      // Hide skeleton and show payment method
      setIsPaymentMethodLoading(false);
      setShowPaymentMethod(true);
      setShowPaymentMethodSkeleton(false);
    }, 2000);
  };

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

    // Handle payment method visibility based on mode and amount
    if (amount === 0) {
      // No amount entered yet - hide notification banner
      setShowPaymentSwitchNotification(false);

      if (newCustomerMode) {
        // New customer mode: hide payment method until amount is entered
        console.log('Amount is 0 in new customer mode - hiding payment method');
        setShowPaymentMethod(false);
        setIsPaymentMethodLoading(false);
        setShowPaymentMethodSkeleton(false);
        setCanSelectCurrency(false);
      } else {
        // Existing customer mode
        // If returning from "Enter amount" action, always hide payment method
        if (isReturningFromEnterAmount.current) {
          console.log('Returning from Enter Amount - showing currency-only pill');
          setShowPaymentMethod(false);
          setIsPaymentMethodLoading(false);
          setShowPaymentMethodSkeleton(false);
          setCanSelectCurrency(true);
        } else if (autoPopulatePaymentMethod) {
          // Auto-populate ON: show default payment method if not currently animating
          if (!showPaymentMethodSkeleton) {
            console.log('Amount is 0 in existing customer mode - showing default payment method (auto-populate ON)');
            setShowPaymentMethod(true);
            setIsPaymentMethodLoading(false);
            setCanSelectCurrency(false);
          }
        } else {
          // Auto-populate OFF: show currency-only pill, hide payment method
          console.log('Amount is 0 in existing customer mode - showing currency-only pill (auto-populate OFF)');
          setShowPaymentMethod(false);
          setIsPaymentMethodLoading(false);
          setShowPaymentMethodSkeleton(false);
          setCanSelectCurrency(true);
        }
      }
      return; // Exit early when amount is 0
    }

    // Track if we're coming from "Enter amount" flow (currency-only state)
    // IMPORTANT: Capture this BEFORE any flag modifications
    const isComingFromEnterAmount = isReturningFromEnterAmount.current;

    // Don't reset the flag here - let it persist until we actually show the notification
    // This prevents the flag from being reset during intermediate currency changes
    if (isReturningFromEnterAmount.current && !showPaymentMethod) {
      setHasManualSelection(false);
    }

    // Amount > 0: Handle payment method selection with animation
    setCanSelectCurrency(false);

    if (!showPaymentMethod) {
      // Initial load: show payment method after delay with skeleton
      console.log('Initial payment method load with skeleton - currency-only pill detected, will auto-populate');
      setIsPaymentMethodLoading(true);
      setShowPaymentMethodSkeleton(true);

      loadTimer = setTimeout(() => {
        if (newCustomerMode) {
          // New customer mode: always default to bank transfer (cheapest option)
          if (!hasManualSelection) {
            setSelectedNewCustomerPaymentMethodId('bank_transfer');
            setBankTransferInfoMessage("Bank transfer is the cheapest option. Other methods available.");
            setShowBankTransferInfoPrompt(true);
          }
          setIsPaymentMethodLoading(false);
          setShowPaymentMethod(true);
          setShowPaymentMethodSkeleton(false);
        } else {
          // Existing customer mode: determine if we should auto-select
          const shouldAutoSelect = !hasManualSelection;
          const currentMethod = getPaymentMethodById(selectedPaymentMethodId);
          const isWiseBalance = currentMethod?.type === 'wise';
          const wiseBalance = WISE_BALANCES[fromCurrency] || 0;
          const hasInsufficientBalance = isWiseBalance && amount > wiseBalance;

          // Check if user manually selected a payment method at amount=0, and now there's a cheaper alternative
          if (hasManualSelection && !shouldAutoSelect && !hasInsufficientBalance) {
            const cheaperMethodAvailable = checkForCheaperMethod(selectedPaymentMethodId, fromCurrency, amount);
            if (cheaperMethodAvailable) {
              // Dismiss any existing payment switch notification
              setShowPaymentSwitchNotification(false);
              // Show the cheaper method suggestion banner
              setShowCheaperMethodBanner(true);
            }
          }

          if (shouldAutoSelect || hasInsufficientBalance) {
            const defaultMethodId = getDefaultPaymentMethod(fromCurrency, amount);

            // Show notification if coming from "Enter amount" flow OR if method is changing
            const shouldShowNotification = isComingFromEnterAmount || (defaultMethodId && defaultMethodId !== selectedPaymentMethodId);

            if (defaultMethodId && defaultMethodId !== selectedPaymentMethodId) {
              // Method is changing - determine notification
              const previousMethod = getPaymentMethodById(selectedPaymentMethodId);
              const newMethod = getPaymentMethodById(defaultMethodId);
              const switchingToBalance = newMethod?.type === 'wise';
              const switchingFromBalance = previousMethod?.type === 'wise';

              const methodDisplayName = newMethod?.type === 'wise'
                ? 'Wise balance'
                : newMethod?.bankName || 'payment method';

              let notificationMessage = `Payment method updated to ${methodDisplayName}`;
              let notificationVariant: 'positive' | 'neutral' = 'positive';

              // Check if we're coming from "Enter amount" flow (initial selection, not switching)
              if (isComingFromEnterAmount) {
                // Initial selection after "Enter amount" - not a switch
                notificationMessage = `We picked the cheapest way to pay for this amount.`;
                notificationVariant = 'positive';
                // Reset the flag now that we've shown the notification
                isReturningFromEnterAmount.current = false;
              } else if (switchingToBalance) {
                // Switching from external to Wise balance
                const wiseAccountName = newMethod?.accountName || 'balance';
                notificationMessage = `Payment switched to Wise ${wiseAccountName} to save on fees`;
                notificationVariant = 'positive';
              } else if (switchingFromBalance || hasInsufficientBalance) {
                // Switching from Wise to external (insufficient balance)
                notificationMessage = `Amount exceeds your balance. Switched to ${methodDisplayName}`;
                notificationVariant = 'neutral';
              }

              // Use unified change function (which will add another 2 second delay with skeleton)
              changePaymentMethodWithAnimation(defaultMethodId, {
                isManualSelection: false,
                showNotification: true,
                notificationVariant,
                notificationMessage
              });

              if (hasInsufficientBalance) {
                setHasManualSelection(false);
              }
              return; // Exit early, the unified function handles the rest
            } else if (isComingFromEnterAmount && defaultMethodId) {
              // Coming from "Enter amount" but method ID hasn't changed - still show notification
              setIsPaymentMethodLoading(false);
              setShowPaymentMethod(true);
              setShowPaymentMethodSkeleton(false);

              // Show the "we picked" notification
              setPaymentSwitchMessage(`We picked the cheapest way to pay for this amount.`);
              setPaymentSwitchVariant('positive');
              setShowPaymentSwitchNotification(true);

              // Reset the flag now that we've shown the notification
              isReturningFromEnterAmount.current = false;

              return; // Exit early
            }
          }

          // No method change needed, just show current method
          setIsPaymentMethodLoading(false);
          setShowPaymentMethod(true);
          setShowPaymentMethodSkeleton(false);
        }
      }, 2000)
    } else {
      // Payment method already showing - check if we need to switch

      if (newCustomerMode) {
        // New customer mode: always keep bank transfer as default
        if (!hasManualSelection && selectedNewCustomerPaymentMethodId !== 'bank_transfer') {
          setIsPaymentMethodLoading(true);
          setShowPaymentMethod(false);
          setShowPaymentMethodSkeleton(true);

          setTimeout(() => {
            setSelectedNewCustomerPaymentMethodId('bank_transfer');
            setBankTransferInfoMessage("Bank transfer is the cheapest option. Other methods available.");
            setShowBankTransferInfoPrompt(true);
            setIsPaymentMethodLoading(false);
            setShowPaymentMethod(true);
            setShowPaymentMethodSkeleton(false);
          }, 2000);
        }
        return;
      }

      // Existing customer mode: check if we should auto-select a different method
      const shouldAutoSelect = !hasManualSelection;
      const currentMethod = getPaymentMethodById(selectedPaymentMethodId);
      const isWiseBalance = currentMethod?.type === 'wise';
      const wiseBalance = WISE_BALANCES[fromCurrency] || 0;
      const hasInsufficientBalance = isWiseBalance && amount > wiseBalance;

      // Check if user manually selected a payment method and now there's a cheaper alternative
      if (hasManualSelection && !shouldAutoSelect && !hasInsufficientBalance) {
        const cheaperMethodAvailable = checkForCheaperMethod(selectedPaymentMethodId, fromCurrency, amount);
        if (cheaperMethodAvailable) {
          // Dismiss any existing payment switch notification
          setShowPaymentSwitchNotification(false);
          // Show the cheaper method suggestion banner
          setShowCheaperMethodBanner(true);
        }
      }

      if (shouldAutoSelect || hasInsufficientBalance) {
        const defaultMethodId = getDefaultPaymentMethod(fromCurrency, amount);

        if (defaultMethodId && defaultMethodId !== selectedPaymentMethodId) {
          console.log('Auto-switching payment method');
          const previousMethod = getPaymentMethodById(selectedPaymentMethodId);
          const newMethod = getPaymentMethodById(defaultMethodId);
          const switchingToBalance = newMethod?.type === 'wise';
          const switchingFromBalance = previousMethod?.type === 'wise';

          const methodDisplayName = newMethod?.type === 'wise'
            ? 'Wise balance'
            : newMethod?.bankName || 'payment method';

          let notificationMessage = `Payment method updated to ${methodDisplayName}`;
          let notificationVariant: 'positive' | 'neutral' = 'positive';

          if (switchingToBalance) {
            // Switching from external to Wise balance
            const wiseAccountName = newMethod?.accountName || 'balance';
            notificationMessage = `Payment switched to Wise ${wiseAccountName} to save on fees`;
            notificationVariant = 'positive';
          } else if (switchingFromBalance || hasInsufficientBalance) {
            // Switching from Wise to external (insufficient balance)
            notificationMessage = `Amount exceeds your balance. Switched to ${methodDisplayName}`;
            notificationVariant = 'neutral';
          }

          changePaymentMethodWithAnimation(defaultMethodId, {
            isManualSelection: false,
            showNotification: true,
            notificationVariant,
            notificationMessage
          });

          if (hasInsufficientBalance) {
            setHasManualSelection(false);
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
  }, [fromAmount, fromCurrency, hasManualSelection, onPaymentMethodChange, showPaymentMethod, showPaymentMethodSkeleton, newCustomerMode, selectedNewCustomerPaymentMethodId, selectedPaymentMethodId]);

  // Track previous payment method for notification messages
  useEffect(() => {
    previousPaymentMethodRef.current = selectedPaymentMethodId;
  }, [selectedPaymentMethodId]);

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
    console.log('=== Quote useEffect triggered ===');
    console.log('fromAmount:', fromAmount);
    console.log('focusedInput:', focusedInput);
    console.log('isSameCurrency:', isSameCurrency);

    const fetchQuote = async () => {
      const numAmount = parseFloat(fromAmount) || 0;
      console.log('fetchQuote called, numAmount:', numAmount);

      if (numAmount === 0) {
        console.log('Amount is 0, setting toAmount to 0');
        onToAmountChangeRef.current('0');
        setReviewDetailsLoaded(false);
        return;
      }

      if (numAmount < 1) {
        console.log('Amount < 1, skipping quote fetch');
        return;
      }

      // In same-currency mode, no conversion needed
      if (isSameCurrency) {
        console.log('Same currency mode, syncing amounts');
        // Don't sync if we're switching from same to cross currency
        if (!isSwitchingFromSameToCross.current) {
          onToAmountChangeRef.current(fromAmount);
        }
        return;
      }

      // Reset the flag after checking
      if (isSwitchingFromSameToCross.current) {
        console.log('Resetting isSwitchingFromSameToCross flag');
        isSwitchingFromSameToCross.current = false;
      }

      console.log('Fetching quote for', fromCurrency, 'to', toCurrency, 'amount:', numAmount);
      setIsLoadingQuote(true);
      const newQuote = await createQuote(fromCurrency, toCurrency, numAmount);

      if (newQuote) {
        console.log('Quote received, targetAmount:', newQuote.targetAmount);
        setQuote(newQuote);
        onToAmountChangeRef.current(newQuote.targetAmount.toString());
      } else {
        console.log('No quote received from API');
      }

      setIsLoadingQuote(false);
    };

    const timeoutId = setTimeout(() => {
      console.log('Timeout fired, focusedInput:', focusedInput);
      if (focusedInput === 'from') {
        console.log('Calling fetchQuote...');
        fetchQuote();
      } else {
        console.log('Skipping fetchQuote because focusedInput is not "from"');
      }
    }, 500);

    return () => {
      console.log('Cleaning up timeout');
      clearTimeout(timeoutId);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

          // Show first-time tooltip in new customer mode
          if (newCustomerMode && !hasSeenTooltip && !skipTooltips) {
            setTimeout(() => {
              setShowFirstTimeTooltip(true);
            }, 800); // Show tooltip 800ms after review details load
          }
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
        onFromAmountChangeRef.current('0');
      } else {
        // In same-currency mode, amounts are equal
        if (isSameCurrency) {
          // Don't sync if we're switching modes
          if (!isSwitchingFromSameToCross.current) {
            onFromAmountChangeRef.current(toAmount);
          }
        } else {
          // Cross-currency: calculate from amount based on to amount
          const calculatedFromAmount = (numAmount / exchangeRate).toFixed(2);
          console.log('Reverse calc: toAmount=', numAmount, 'fromAmount=', calculatedFromAmount, 'rate=', exchangeRate);
          onFromAmountChangeRef.current(calculatedFromAmount);

          // Reset the switching flag
          if (isSwitchingFromSameToCross.current) {
            console.log('Resetting switch flag after reverse calc');
            isSwitchingFromSameToCross.current = false;
          }
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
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

  const handleCurrencySelection = (currency: { code: string; name: string; country: string; flag: string }) => {
    // Close the currency selector
    setShowCurrencySelector(false);

    // Update the currency
    onFromCurrencyChange(currency.code);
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
      case 'AUD':
        return '/flags/Australia.svg';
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

  const truncateName = (name: string, maxLength: number = 12): string => {
    if (name.length <= maxLength) {
      return name;
    }
    return name.substring(0, maxLength) + '..';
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

  return (
    <motion.div
      className="absolute inset-0 h-full bg-wise-background-screen flex flex-col overflow-y-auto"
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
      <div className="px-4 py-4 flex justify-between items-center flex-shrink-0 z-10">
        <Button variant="neutral-grey" size="medium" iconOnly onClick={onBack}>
          <ArrowLeft className="h-5 w-5" />
        </Button>

        <div className="flex items-center justify-center flex-1">
          {!isSameCurrency ? (
            <button
              className="flex items-center rounded-full transition-colors"
              style={{
                backgroundColor: 'var(--wise-interactive-neutral-grey)',
                height: '36px',
                paddingLeft: '8px',
                paddingRight: '8px',
              }}
              onClick={() => {/* Rate details */}}
            >
              {/* Padlock icon */}
              <Image src="/icons/padlock.svg" alt="Locked rate" width={15} height={15} className="flex-shrink-0" />

              {/* Divider */}
              <div className="flex-shrink-0" style={{ width: '1px', height: '16px', backgroundColor: 'rgba(14, 15, 12, 0.12)', marginLeft: '6px', marginRight: '6px' }} />

              {/* Animated text area - invisible spacer sets fixed width from longest text */}
              <div className="relative overflow-hidden flex items-center justify-center" style={{ height: '20px', padding: '0 4px' }}>
                {/* Invisible spacer to maintain width of the longer text */}
                <span className="text-sm font-semibold whitespace-nowrap invisible" aria-hidden="true">
                  {`1 ${fromCurrency} = ${exchangeRate.toFixed(4)} ${toCurrency}`}
                </span>
                <AnimatePresence mode="wait">
                  <motion.div
                    key={showRateGuarantee ? 'guaranteed' : 'rate'}
                    initial={{
                      opacity: 0,
                      y: 8,
                      filter: 'blur(1px)'
                    }}
                    animate={{
                      opacity: 1,
                      y: 0,
                      filter: 'blur(0px)'
                    }}
                    exit={{
                      opacity: 0,
                      y: -8,
                      filter: 'blur(1px)'
                    }}
                    transition={{
                      duration: 0.3,
                      ease: [0.4, 0.0, 0.2, 1]
                    }}
                    className="absolute inset-0 flex items-center justify-center"
                  >
                    <span className="text-sm font-semibold text-wise-content-primary whitespace-nowrap">
                      {showRateGuarantee
                        ? 'Rate guaranteed'
                        : `1 ${fromCurrency} = ${exchangeRate.toFixed(4)} ${toCurrency}`
                      }
                    </span>
                  </motion.div>
                </AnimatePresence>
              </div>

              <ChevronRight className="h-4 w-4 text-wise-content-tertiary flex-shrink-0 ml-1" />
            </button>
          ) : (
            <div />
          )}
        </div>

        <Button variant="neutral-grey" size="medium" iconOnly>
          <Image
            src="/icons/assist.svg"
            alt="AI Assistant"
            width={20}
            height={20}
          />
        </Button>
      </div>

      {/* Scrollable content area - wraps Amount Display and Review Details */}
      <div
        ref={scrollContainerRef}
        style={{
          flex: '1 1 0',
          minHeight: 0,
          overflowY: 'auto',
          WebkitOverflowScrolling: 'touch',
          overscrollBehavior: 'contain',
          position: 'relative',
          zIndex: 0
        }}
      >
        {/* Amount Display - Always Visible */}
        <div className="px-4 pt-4 pb-6">

        {/* Bank Transfer Info Prompt - New customer flow, shown when amount entered */}
        <AnimatePresence>
          {newCustomerMode && showBankTransferInfoPrompt && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              className="mb-4 overflow-hidden"
            >
              <InfoPrompt
                message={bankTransferInfoMessage}
                onDismiss={() => setShowBankTransferInfoPrompt(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Payment Method Update Alert Banner - Full width above From row */}
        <AnimatePresence>
          {showPaymentSwitchNotification && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              className="mb-4 overflow-hidden"
            >
              <InfoPrompt
                message={paymentSwitchMessage}
                onDismiss={() => setShowPaymentSwitchNotification(false)}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Cheaper Payment Method Suggestion Banner */}
        <AnimatePresence>
          {showCheaperMethodBanner && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
              className="mb-4 overflow-hidden"
            >
              <button
                onClick={() => {
                  setShowCheaperMethodBanner(false);
                  setShowPaymentMethodSelector(true);
                }}
                className="rounded-2xl px-4 py-3 flex items-start gap-3 w-full text-left cursor-pointer hover:opacity-90 transition-opacity"
                style={{ backgroundColor: '#E0F7F7' }}
              >
                {/* Piggy Bank Icon - 24x24 */}
                <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                  <PiggyBank className="h-6 w-6" style={{ color: '#163300' }} />
                </div>

                {/* Message */}
                <div className="flex-1 text-sm leading-relaxed" style={{ color: '#163300' }}>
                  There's a cheaper way to pay. Tap below to see more payment options.
                </div>

                {/* Close Button - 24x24 circular container */}
                <div
                  onClick={(e) => {
                    e.stopPropagation();
                    setShowCheaperMethodBanner(false);
                  }}
                  className="flex-shrink-0 w-6 h-6 rounded-full flex items-center justify-center hover:opacity-70 transition-opacity"
                  style={{ backgroundColor: 'rgba(22, 51, 0, 0.08)' }}
                  aria-label="Dismiss notification"
                >
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                    <path d="M12 4L4 12M4 4L12 12" stroke="#163300" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                  </svg>
                </div>
              </button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* You Send - Label and Payment Method (always visible) */}
        <div className="mb-4">
          <div className="flex items-center" style={{ gap: '16px' }}>
            <label className="font-semibold text-wise-content-primary whitespace-nowrap flex-shrink-0">{'From'}</label>
            <div className="flex items-center gap-2 flex-1 justify-end min-w-0">
              <button
                ref={paymentMethodRef}
                onClick={() => {
                  // Dismiss notification banners when user taps from pill
                  setShowPaymentSwitchNotification(false);
                  setShowCheaperMethodBanner(false);

                  const amount = parseFloat(fromAmount) || 0;

                  if (amount === 0 && newCustomerMode && newCustomerOption === 1) {
                    // New customer Option 1 with amount 0: open payment method selector with disabled methods
                    setShowPaymentMethodSelector(true);
                  } else if (amount === 0 && newCustomerMode && newCustomerOption === 2) {
                    // New customer Option 2 with amount 0: open currency selector
                    onSelectRecipientCurrency?.('from');
                  } else if (amount === 0 && !newCustomerMode && !autoPopulatePaymentMethod) {
                    // Existing customer mode with amount 0 and auto-populate OFF: open currency selector
                    setShowCurrencySelector(true);
                  } else {
                    // All other cases: open payment method selector
                    const currentMethod = getPaymentMethodById(selectedPaymentMethodId);
                    if (currentMethod?.type === 'external') {
                      setCameFromOtherTab(true);
                    }
                    setShowPaymentMethodSelector(true);
                  }
                }}
                className={`flex items-center gap-1 rounded-full transition-colors relative border min-w-0 max-w-full ${isPaymentMethodLoading ? 'border-transparent' : 'border-wise-border-secondary hover:bg-wise-background-neutral'}`}
                style={{
                  paddingLeft: '7px',
                  paddingRight: '8px',
                  paddingTop: '7px',
                  paddingBottom: '7px',
                  zIndex: showFirstTimeTooltip ? 51 : 10,
                  ...(isPaymentMethodLoading ? {
                    backgroundImage: 'linear-gradient(white, white), linear-gradient(90deg, rgba(229,231,235,0.3) 0%, rgba(229,231,235,0.3) 40%, rgba(255,255,255,0.9) 50%, rgba(229,231,235,0.3) 60%, rgba(229,231,235,0.3) 100%)',
                    backgroundOrigin: 'border-box',
                    backgroundClip: 'padding-box, border-box',
                    backgroundSize: '100% 100%, 200% 100%',
                    animation: 'shimmer-rotate 2s ease-in-out infinite',
                  } : {}),
                }}
              >
                {showPaymentMethod ? (
                  // Payment method loaded: Show payment method with animation
                  <motion.div
                    initial={{ opacity: 0, x: 20, scale: 0.95 }}
                    animate={{ opacity: 1, x: 0, scale: 1 }}
                    transition={{ duration: 0.4, ease: [0.4, 0, 0.2, 1] }}
                    className="flex items-center gap-1 min-w-0"
                  >
                    {selectedPaymentMethod?.type === 'wise' ? (
                      // Wise account: Show overlapping avatars, account name, currency
                      <>
                        <div className="flex items-center relative" style={{ marginRight: '2px' }}>
                          {/* Account avatar (on top) */}
                          <div className="w-6 h-6 relative z-10 rounded-full bg-white" style={{ boxShadow: '0 0 0 2px white' }}>
                            <Image
                              src="/icons/wise-badge.svg"
                              alt="Wise"
                              width={24}
                              height={24}
                            />
                          </div>
                          {/* Currency avatar (behind, offset by 4px) */}
                          <div className="w-6 h-6 rounded-full overflow-hidden relative" style={{ marginLeft: '-4px', boxShadow: '0 0 0 2px white' }}>
                            <Image
                              src={getFlagPath(fromCurrency)}
                              alt={fromCurrency}
                              width={24}
                              height={24}
                              className="object-cover"
                            />
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-wise-content-primary truncate min-w-0">{selectedPaymentMethod.accountName || paymentMethodName}</span>
                        <div className="w-[2px] h-[2px] rounded-full bg-wise-content-secondary flex-shrink-0" style={{ opacity: 0.6 }}></div>
                        <span className="text-sm font-semibold text-wise-content-secondary flex-shrink-0">{fromCurrency}</span>
                      </>
                    ) : (
                      // External bank: Show overlapping avatars, account name, currency
                      <>
                        <div className="flex items-center relative" style={{ marginRight: '2px' }}>
                          {/* Account avatar (on top) */}
                          <div className="w-6 h-6 rounded-full overflow-hidden relative z-10 bg-wise-interactive-neutral-grey flex items-center justify-center" style={{ boxShadow: '0 0 0 2px white' }}>
                            {newCustomerMode && selectedNewCustomerPaymentMethodId && parseFloat(fromAmount) > 0 ? (
                              // New customer: Show payment type icon
                              getNewCustomerPaymentIcon(paymentMethodName)
                            ) : selectedPaymentMethod?.type === 'wise' ? (
                              // Wise account icon
                              <Image
                                src="/icons/wise-badge.svg"
                                alt="Wise"
                                width={24}
                                height={24}
                              />
                            ) : selectedPaymentMethod?.icon &&
                               selectedPaymentMethod.icon !== 'visa' &&
                               selectedPaymentMethod.icon !== 'mastercard' &&
                               selectedPaymentMethod.icon !== 'apple' &&
                               selectedPaymentMethod.icon !== 'building2' ? (
                              // External bank with actual bank icon
                              <Image
                                src={`/banks/${fromCurrency === 'USD' ? 'us' : fromCurrency === 'EUR' ? 'ger' : fromCurrency === 'AUD' ? 'au' : 'uk'}/${selectedPaymentMethod.icon}.webp`}
                                alt={paymentMethodName}
                                width={24}
                                height={24}
                                className="object-contain"
                                onError={(e) => {
                                  // Fallback if image fails to load
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                }}
                              />
                            ) : (
                              // Generic payment method icons (card, Apple Pay, etc.)
                              getPaymentMethodIcon(selectedPaymentMethod?.paymentMethodName || '')
                            )}
                          </div>
                          {/* Currency avatar (behind, offset by 4px) */}
                          <div className="w-6 h-6 rounded-full overflow-hidden relative" style={{ marginLeft: '-4px', boxShadow: '0 0 0 2px white' }}>
                            <Image
                              src={getFlagPath(fromCurrency)}
                              alt={fromCurrency}
                              width={24}
                              height={24}
                              className="object-cover"
                            />
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-wise-content-primary truncate min-w-0">{paymentMethodName}</span>
                        <div className="w-[2px] h-[2px] rounded-full bg-wise-content-secondary flex-shrink-0" style={{ opacity: 0.6 }}></div>
                        <span className="text-sm font-semibold text-wise-content-secondary flex-shrink-0">{fromCurrency}</span>
                      </>
                    )}
                  </motion.div>
                ) : showPaymentMethodSkeleton ? (
                  // Skeleton loading state
                  <>
                    <div className="flex items-center relative" style={{ marginRight: '2px' }}>
                      {/* Skeleton account avatar with white background */}
                      <div className="w-6 h-6 rounded-full relative z-10 bg-white animate-pulse" style={{ boxShadow: '0 0 0 2px white' }}>
                        <div className="w-full h-full rounded-full bg-wise-background-neutral animate-pulse"></div>
                      </div>
                      {/* Skeleton currency avatar (behind, offset by 4px) */}
                      <div className="w-6 h-6 rounded-full relative bg-white animate-pulse" style={{ marginLeft: '-4px', boxShadow: '0 0 0 2px white' }}>
                        <div className="w-full h-full rounded-full bg-wise-background-neutral animate-pulse"></div>
                      </div>
                    </div>
                    {/* Skeleton account name bar */}
                    <div className="h-3 bg-wise-background-neutral animate-pulse rounded" style={{ width: '96px' }}></div>
                    {/* Skeleton currency label */}
                    <div className="h-3 bg-wise-background-neutral animate-pulse rounded" style={{ width: '28px' }}></div>
                  </>
                ) : (
                  // Empty state or loading: Show only currency flag without payment method
                  <>
                    {newCustomerMode && selectedNewCustomerPaymentMethodId && parseFloat(fromAmount) > 0 ? (
                      // New customer with payment method selected: Show payment icon + currency
                      <>
                        <div className="flex items-center relative" style={{ marginRight: '2px' }}>
                          {/* Payment type avatar */}
                          <div className="w-6 h-6 rounded-full relative z-10 bg-wise-interactive-neutral-grey flex items-center justify-center" style={{ boxShadow: '0 0 0 2px white' }}>
                            {getNewCustomerPaymentIcon(paymentMethodName)}
                          </div>
                          {/* Currency avatar (behind, offset by 4px) */}
                          <div className="w-6 h-6 rounded-full overflow-hidden relative" style={{ marginLeft: '-4px', boxShadow: '0 0 0 2px white' }}>
                            <Image
                              src={getFlagPath(fromCurrency)}
                              alt={fromCurrency}
                              width={24}
                              height={24}
                              className="object-cover"
                            />
                          </div>
                        </div>
                        <span className="text-sm font-semibold text-wise-content-primary truncate min-w-0">{paymentMethodName}</span>
                        <div className="w-[2px] h-[2px] rounded-full bg-wise-content-secondary flex-shrink-0" style={{ opacity: 0.6 }}></div>
                        <span className="text-sm font-semibold text-wise-content-secondary flex-shrink-0">{fromCurrency}</span>
                      </>
                    ) : (
                      // Empty state: Just currency
                      <>
                        <div className="w-6 h-6 rounded-full overflow-hidden" style={{ boxShadow: '0 0 0 2px white' }}>
                          <Image
                            src={getFlagPath(fromCurrency)}
                            alt={fromCurrency}
                            width={24}
                            height={20}
                          />
                        </div>
                        <span className="text-sm font-semibold text-wise-content-secondary">{fromCurrency}</span>
                      </>
                    )}
                  </>
                )}
                <ChevronDown className="h-4 w-4 text-wise-content-tertiary" />
              </button>
            </div>
          </div>

          {/* Available balance display - only for cross-currency */}
          <div className="relative mt-1 overflow-hidden" style={{ minHeight: (showKeyboard && showPaymentMethod && selectedPaymentMethod?.type === 'wise' && !isSameCurrency && selectedPaymentMethod?.balance) ? '28px' : '0px' }}>
            <AnimatePresence>
              {/* Show available balance when using Wise balance - only for cross-currency */}
              {showKeyboard &&
               showPaymentMethod &&
               selectedPaymentMethod?.type === 'wise' &&
               !isSameCurrency &&
               selectedPaymentMethod?.balance && (() => {
                 // Parse balance from string like "600.00 GBP" or "10,000.00 GBP"
                 const balanceMatch = selectedPaymentMethod.balance.match(/^([\d,]+\.?\d*)\s+([A-Z]{3})$/);
                 if (!balanceMatch) return false;
                 const balanceAmount = parseFloat(balanceMatch[1].replace(/,/g, ''));
                 const balanceCurrency = balanceMatch[2];
                 return (
                <motion.div
                  key="balance-display"
                  initial={{ y: -28 }}
                  animate={{ y: 0 }}
                  exit={{ y: -28 }}
                  transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                  className="absolute top-0 right-0 flex justify-end"
                >
                  <div className="px-2 py-1">
                    <div className="text-xs font-normal text-wise-content-secondary">
                      {'Available: '}
                      <button
                        onClick={() => {
                          onFromAmountChange(balanceAmount.toString());
                        }}
                        className="font-semibold text-wise-content-secondary hover:text-wise-content-primary underline cursor-pointer transition-colors"
                      >
                        {formatAmount(balanceAmount, balanceCurrency)}
                      </button>
                    </div>
                  </div>
                </motion.div>
                 );
               })()}

            </AnimatePresence>
          </div>

          {/* Numeric Input - Hidden in same-currency mode */}
          <AnimatePresence>
            {!isSameCurrency && (
              <motion.div
                initial={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                className="flex items-center gap-4 overflow-hidden"
              >
                <label className="text-sm text-wise-content-tertiary whitespace-nowrap invisible">From</label>
                <div className="flex items-center gap-2 flex-1 justify-end" ref={fromInputRef}>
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
        {/* <div className="border-t border-dashed border-wise-border-neutral my-6" /> */}

        {/* To section - Only show if recipient exists */}
        {(recipient !== null || newCustomerMode) && (
          <div className="mb-2 mt-3">
            <div className="flex items-center" style={{ gap: '16px' }}>
              <label className="font-semibold text-wise-content-primary whitespace-nowrap flex-shrink-0">
                To
              </label>
              <div className="flex items-center gap-2 flex-1 justify-end min-w-0">
                  <button
                  onClick={() => {
                    console.log('To pill clicked', { newCustomerMode, recipient, hasCallback: !!onSelectRecipientCurrency });
                    return newCustomerMode && !recipient ? onSelectRecipientCurrency?.('to') : setShowRecipientDetailsModal(true);
                  }}
                  className={`flex items-center gap-1 border border-wise-border-secondary rounded-full hover:bg-wise-background-neutral transition-colors min-w-0 max-w-full`}
                  style={{
                    paddingLeft: '7px',
                    paddingRight: '8px',
                    paddingTop: '7px',
                    paddingBottom: '7px',
                  }}>
                  {newCustomerMode && !recipient ? (
                    // New customer empty state: Show only currency avatar
                    <div className="w-6 h-6 rounded-full overflow-hidden" style={{ boxShadow: '0 0 0 2px white' }}>
                      <Image
                        src={getFlagPath(toCurrency)}
                        alt={toCurrency}
                        width={24}
                        height={24}
                        className="object-cover"
                      />
                    </div>
                  ) : (
                    // Has recipient: Show overlapping avatars
                    <div className="flex items-center relative" style={{ marginRight: '2px' }}>
                      {/* Recipient avatar (on top) - photo, bank icon, or landmark fallback */}
                      <div className="w-6 h-6 rounded-full overflow-hidden relative z-10 bg-wise-interactive-neutral-grey flex items-center justify-center" style={{ boxShadow: '0 0 0 2px white' }}>
                        {recipient?.avatar ? (
                          // Show recipient photo if available
                          <Image
                            src={recipient.avatar}
                            alt={recipient.name}
                            width={24}
                            height={24}
                            className="object-cover"
                          />
                        ) : recipient?.badges?.find(b => b.type === 'image' && b.src)?.src ? (
                          // Show bank icon if available
                          <Image
                            src={recipient.badges.find(b => b.type === 'image' && b.src)!.src}
                            alt={recipient?.bankName || 'Bank'}
                            width={20}
                            height={20}
                            className="object-contain"
                          />
                        ) : (
                          // Show Landmark icon as fallback
                          <Landmark className="w-3 h-3 text-wise-content-primary" />
                        )}
                      </div>
                      {/* Currency avatar (behind, offset by 4px) */}
                      <div className="w-6 h-6 rounded-full overflow-hidden relative" style={{ marginLeft: '-4px', boxShadow: '0 0 0 2px white' }}>
                        <Image
                          src={getFlagPath(toCurrency)}
                          alt={toCurrency}
                          width={24}
                          height={24}
                          className="object-cover"
                        />
                      </div>
                    </div>
                  )}
                  {recipient?.name && (
                    <>
                      <span className="text-sm font-semibold text-wise-content-primary truncate min-w-0">{recipient.name}</span>
                      <div className="w-[2px] h-[2px] rounded-full bg-wise-content-secondary flex-shrink-0" style={{ opacity: 0.6 }}></div>
                    </>
                  )}
                  <span className="text-sm font-semibold text-wise-content-secondary flex-shrink-0">{toCurrency}</span>
                  {newCustomerMode && !recipient ? (
                    <ChevronDown className="h-4 w-4 text-wise-content-tertiary" />
                  ) : isWiseRecipient(recipient) ? (
                    <ChevronDown className="h-4 w-4 text-wise-content-tertiary" />
                  ) : (
                    <ChevronDown className="h-4 w-4 text-wise-content-tertiary" />
                  )}
                </button>
              </div>
            </div>
            <div className="flex items-center gap-4 overflow-hidden">
              <label className="text-sm text-wise-content-tertiary whitespace-nowrap invisible">To</label>
              <div className="flex items-center gap-2 flex-1 justify-end" ref={toInputRef}>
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

            {/* Balance display for same-currency transactions */}
            {isSameCurrency && (
              <div className="relative mt-1 overflow-hidden" style={{ minHeight: (showKeyboard && showPaymentMethod && selectedPaymentMethod?.type === 'wise' && WISE_BALANCES[fromCurrency] !== undefined) ? '28px' : '0px' }}>
                <AnimatePresence>
                  {/* Show available balance when using Wise balance */}
                  {showKeyboard &&
                   showPaymentMethod &&
                   selectedPaymentMethod?.type === 'wise' &&
                   WISE_BALANCES[fromCurrency] !== undefined && (
                    <motion.div
                      key="balance-display-sccy"
                      initial={{ y: -28 }}
                      animate={{ y: 0 }}
                      exit={{ y: -28 }}
                      transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
                      className="absolute top-0 right-0 flex justify-end"
                    >
                      <div className="px-2 py-1">
                        <div className="text-xs font-normal text-wise-content-secondary">
                          {'Available: '}
                          <button
                            onClick={() => {
                              const balanceAmount = WISE_BALANCES[fromCurrency].toString();
                              onToAmountChange(balanceAmount);
                            }}
                            className="font-semibold text-wise-content-secondary hover:text-wise-content-primary underline cursor-pointer transition-colors"
                          >
                            {formatAmount(WISE_BALANCES[fromCurrency], fromCurrency)}
                          </button>
                        </div>
                      </div>
                    </motion.div>
                  )}

                </AnimatePresence>
              </div>
            )}
          </div>
        )}

        {/* Currency info prompt - New customer flow only, shown after country selection */}
        {newCustomerMode && selectedCountry && showCurrencyInfoPrompt && fromCurrency !== toCurrency && (
          <div className="mt-4">
            <InfoPrompt
              message={`We've selected the local currency for ${selectedCountry.name} but other currencies are available.`}
            />
          </div>
        )}

      </div>

        {/* Review Details - Always visible, loads in background while keyboard is open */}
        <div className="px-4 pb-6">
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
              <button
                onClick={() => setShowFeesModal(true)}
                className="w-full flex items-center justify-between py-4"
              >
                <p className="text-sm font-semibold" style={{ color: '#454745' }}>Total fees</p>
                <div className="flex items-center" style={{ gap: '4px' }}>
                  <span className="text-sm font-semibold" style={{ color: '#163300' }}>{fee === 0 ? 'No fees' : `${fee.toFixed(2)} ${fromCurrency}`}</span>
                  {fee > 0 && <ChevronRight className="h-5 w-5" style={{ color: '#163300' }} />}
                </div>
              </button>

              {/* Arrival Time */}
              <div className="w-full flex items-center justify-between py-4">
                <p className="text-sm font-semibold" style={{ color: '#454745' }}>Arrives in seconds</p>
                <Button variant="neutral" size="small" onClick={() => console.log('Schedule disabled')}>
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
                        className="text-sm font-semibold text-wise-content-secondary"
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

        {/* Keyboard spacer - creates space in the layout for the keyboard */}
        {showKeyboard && <div style={{ height: '420px', flexShrink: 0 }} />}
      </div>

      {/* Toast - positioned above keyboard when open, or at bottom over continue button when closed */}
      <div
        className="absolute left-0 right-0 z-40 pointer-events-none"
        style={{
          bottom: showKeyboard ? '336px' : '16px'
        }}
      >
        <Toast text={toastMessage} isVisible={showToast} />
      </div>

      {/* iOS-Style Keyboard - Slides down when Hide is pressed */}
      <AnimatePresence>
        {showKeyboard && (
          <motion.div
            initial={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
            className="absolute bottom-0 left-0 right-0 z-50 pb-8 pointer-events-auto"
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
              className="absolute bottom-0 left-0 right-0 pb-8 z-50"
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
            onClick={() => {
              if (newCustomerMode && onAddRecipient) {
                onAddRecipient(fee);
              } else {
                // Update quote with the calculated fee before passing
                const updatedQuote = quote ? { ...quote, fee } : null;
                onContinue(updatedQuote);
              }
            }}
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
                {/* Exchange rate - hidden for same currency transfers */}
                {fromCurrency !== toCurrency && (
                  <div className="border-t border-wise-border-neutral pt-3">
                    <div className="flex justify-between py-2">
                      <span className="text-wise-content-secondary">Exchange rate</span>
                      <span className="font-semibold text-wise-content-primary">1 {fromCurrency} = {exchangeRate.toFixed(4)} {toCurrency}</span>
                    </div>
                  </div>
                )}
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
      <AnimatePresence>
        {showPaymentMethodSelector && (
          <>
            {/* Backdrop overlay */}
            <motion.div
              className="absolute inset-0 bg-black z-40"
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setShowPaymentMethodSelector(false)}
            />
            <PaymentMethodSelector
          selectedMethodId={newCustomerMode ? (hasManualSelection ? selectedNewCustomerPaymentMethodId : '') : (parseFloat(fromAmount) > 0 ? selectedPaymentMethodId : '')}
          currency={shouldReopenPaymentSelector ? (selectedCurrencyFromSelector || fromCurrency) : fromCurrency}
          defaultTab={cameFromOtherTab ? "external" : undefined}
          mode={newCustomerMode ? 'new-customer' : 'standard'}
          amount={parseFloat(fromAmount) || 0}
          hideFees={isAmountZero}
          onSelect={(methodId, selectedCurrency) => {
            console.log('=== PAYMENT METHOD SELECTION ===');
            console.log('Method ID:', methodId);
            console.log('Selected Currency from selector:', selectedCurrency);
            console.log('Current fromCurrency:', fromCurrency);

            setShowPaymentMethodSelector(false);
            setCameFromOtherTab(false);

            // Reset the "Enter amount" flag since user is manually selecting a payment method
            isReturningFromEnterAmount.current = false;

            // Check if this is an external payment method selected from Other tab with a specific currency
            const selectedMethod = getPaymentMethodById(methodId);
            console.log('Selected method:', selectedMethod);
            const isExternalMethod = selectedMethod?.type === 'external';
            console.log('Is external method?', isExternalMethod);

            if (newCustomerMode) {
              // New customer mode: show skeleton then update
              setShowPaymentMethod(false);
              setShowPaymentMethodSkeleton(true);

              setTimeout(() => {
                setSelectedNewCustomerPaymentMethodId(methodId);
                setHasManualSelection(true);
                setShowPaymentMethod(true);
                setShowPaymentMethodSkeleton(false);

                // Show InfoPrompt only for bank transfer (cheapest)
                if (methodId === 'bank_transfer') {
                  setBankTransferInfoMessage("Bank transfer is the cheapest option. Other methods available.");
                  setShowBankTransferInfoPrompt(true);
                } else {
                  setShowBankTransferInfoPrompt(false);
                }
              }, 2000);
            } else {
              // Existing customer mode

              // If a currency was passed (from Other tab) and the method supports it, update currency first
              const shouldChangeCurrency = isExternalMethod && selectedCurrency && selectedMethod?.currencies.includes(selectedCurrency) && selectedCurrency !== fromCurrency;
              console.log('Should change currency?', shouldChangeCurrency);
              console.log('Method supports currency?', selectedMethod?.currencies.includes(selectedCurrency || ''));

              if (shouldChangeCurrency) {
                console.log('*** UPDATING CURRENCY TO:', selectedCurrency);
                // Set flag to indicate this currency change comes from payment method selection
                currencyChangeFromPaymentMethodRef.current = true;
                // Update currency first, then set payment method after a brief delay
                onFromCurrencyChange(selectedCurrency);

                // Wait for currency change to propagate, then update payment method
                setTimeout(() => {
                  console.log('*** NOW UPDATING PAYMENT METHOD TO:', methodId);
                  changePaymentMethodWithAnimation(methodId, {
                    isManualSelection: true,
                    showNotification: false
                  });
                }, 50);
              } else {
                console.log('*** UPDATING PAYMENT METHOD IMMEDIATELY TO:', methodId);
                // No currency change needed, update payment method immediately
                changePaymentMethodWithAnimation(methodId, {
                  isManualSelection: true,
                  showNotification: false
                });

                // Check if there's a cheaper payment method available
                const amount = parseFloat(fromAmount) || 0;
                if (amount > 0 && selectedMethod) {
                  const cheaperMethodAvailable = checkForCheaperMethod(methodId, fromCurrency, amount);
                  if (cheaperMethodAvailable) {
                    // Dismiss any existing payment switch notification
                    setShowPaymentSwitchNotification(false);
                    // Show the cheaper method suggestion banner
                    setShowCheaperMethodBanner(true);
                  }
                }
              }
            }
          }}
          onCurrencyChange={(newCurrency) => {
            console.log('Currency change in new customer mode:', newCurrency);
            onFromCurrencyChange(newCurrency);
          }}
          onClose={() => { setShowPaymentMethodSelector(false); setCameFromOtherTab(false); }}
          onOtherCurrencyClick={() => {
            setShowPaymentMethodSelector(false);
            setCameFromOtherTab(true);
            onOtherCurrencyClick?.('from');
          }}
          onEnterAmountClick={(selectedCurrency) => {
            // Close the payment method selector first
            setShowPaymentMethodSelector(false);

            // Map currency to saved payment method
            const currencyToPaymentMethod: Record<string, string> = {
              'GBP': 'barclays-gbp',
              'USD': 'bofa-usd',
              'EUR': 'deutsche-bank-eur',
              'AUD': 'aud-bank-transfer'
            };

            // Update fromCurrency to the selected currency from the currency selector
            if (selectedCurrency) {
              onFromCurrencyChange(selectedCurrency);

              // Set the appropriate payment method for this currency
              const paymentMethodId = currencyToPaymentMethod[selectedCurrency] || 'barclays-gbp';

              if (newCustomerMode) {
                setSelectedNewCustomerPaymentMethodId('bank_transfer');
                setHasManualSelection(false);
              } else {
                // Existing customer mode - use the callback prop
                onPaymentMethodChange(paymentMethodId);
              }
            }

            // Reset the flag since we're populating a payment method
            isReturningFromEnterAmount.current = false;

            // Focus on the from input when "Enter amount" is clicked
            setFocusedInput('from');
            setShowKeyboard(true);

            // Scroll to the from input
            setTimeout(() => {
              fromInputRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
            }, 100);
          }}
        />
          </>
        )}
      </AnimatePresence>

      {/* Currency Selector Modal - For existing customer at amount zero with feature flag */}
      {showCurrencySelector && (
        <CurrencySelector
          onCurrencySelect={handleCurrencySelection}
          onClose={() => setShowCurrencySelector(false)}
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
              <Button variant="neutral-grey" size="medium" iconOnly onClick={() => setShowRecipientDetailsModal(false)}>
                <X className="h-6 w-6" />
              </Button>
            </div>

            {/* Recipient Info - Centered */}
            <div className="flex flex-col items-center mb-6">
              <div className="relative mb-3">
                {recipient.avatar ? (
                  <div className="w-16 h-16 rounded-full overflow-hidden bg-wise-background-neutral">
                    <Image
                      src={recipient.avatar}
                      alt={recipient.name}
                      width={64}
                      height={64}
                      className="object-cover"
                    />
                  </div>
                ) : (
                  <div className="w-16 h-16 rounded-full bg-wise-background-neutral flex items-center justify-center">
                    <span className="text-2xl font-semibold text-wise-content-primary">
                      {recipient.initials || recipient.name.substring(0, 2).toUpperCase()}
                    </span>
                  </div>
                )}
                {/* Badge - Currency flag or Wise icon */}
                {(() => {
                  const flagBadge = recipient.badges?.find(b => b.flag);
                  const isWise = recipient.handle?.startsWith('@');

                  return (flagBadge || isWise) && (
                    <div
                      className="absolute -bottom-1 -right-1 w-7 h-7 rounded-full border-2 border-white bg-white flex items-center justify-center overflow-hidden"
                      style={isWise ? { backgroundColor: '#9FE870' } : undefined}
                    >
                      {isWise ? (
                        <div className="w-4 h-4 flex items-center justify-center">
                          <svg width="16" height="16" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <path d="M16.6875 35.9137L24.9669 26.1742H24.9645L19.9316 17.3438H47.3125L36.7144 46.6453H30.7088L39.4858 22.3349H28.1638L30.6815 26.6952L30.669 26.8153L26.798 31.3208H33.132L31.4701 35.9137H16.6875Z" fill="#163300"/>
                          </svg>
                        </div>
                      ) : (
                        <div className="w-full h-full rounded-full border border-wise-border-neutral overflow-hidden bg-white">
                          <Image
                            src={flagBadge!.flag!}
                            alt="Flag"
                            width={28}
                            height={28}
                            className="object-cover w-full h-full"
                          />
                        </div>
                      )}
                    </div>
                  );
                })()}
              </div>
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
                  <span className="text-sm font-semibold text-wise-content-primary">{getFullBankName(recipient.bankName)}</span>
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
                <div className="flex justify-between py-3 items-center">
                  <span className="text-sm text-wise-content-secondary">Currency</span>
                  <button className="flex items-center gap-2 px-3 py-2 bg-white border border-wise-border-neutral rounded-full hover:bg-wise-background-neutral transition-colors">
                    <div className="w-6 h-6 rounded-full overflow-hidden">
                      <Image
                        src={getFlagPath(toCurrency)}
                        alt={toCurrency}
                        width={24}
                        height={24}
                      />
                    </div>
                    <span className="font-semibold text-wise-content-secondary">{toCurrency}</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                      <path d="M6 9l6 6 6-6" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  </button>
                </div>
              )}
            </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* First-time tooltip overlay - HIDDEN for new customer mode */}
      <AnimatePresence>
        {showFirstTimeTooltip && false && (
          <>
            {/* Dark overlay with cutout */}
            {paymentMethodRef.current && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 z-50 pointer-events-auto"
                onClick={() => {
                  setShowFirstTimeTooltip(false);
                  setHasSeenTooltip(true);
                }}
              >
                <svg width="100%" height="100%" className="absolute inset-0">
                  <defs>
                    <mask id="spotlight-mask">
                      <rect width="100%" height="100%" fill="white" />
                      <rect
                        x={paymentMethodRef.current.offsetLeft - 4}
                        y={paymentMethodRef.current.offsetTop - 4}
                        width={paymentMethodRef.current.offsetWidth + 8}
                        height={paymentMethodRef.current.offsetHeight + 8}
                        rx={paymentMethodRef.current.offsetHeight / 2 + 4}
                        ry={paymentMethodRef.current.offsetHeight / 2 + 4}
                        fill="black"
                      />
                    </mask>
                  </defs>
                  <rect width="100%" height="100%" fill="rgba(0, 0, 0, 0.6)" mask="url(#spotlight-mask)" />
                </svg>
              </motion.div>
            )}

            {/* Tooltip */}
            {paymentMethodRef.current && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="absolute z-50 pointer-events-none flex justify-end px-4"
                style={{
                  top: paymentMethodRef.current.offsetTop + paymentMethodRef.current.offsetHeight + 16,
                  left: 0,
                  right: 0,
                }}
              >
                {/* Triangle pointer */}
                <div
                  className="absolute w-0 h-0"
                  style={{
                    left: paymentMethodRef.current.offsetLeft + paymentMethodRef.current.offsetWidth / 2 - 8,
                    top: -8,
                    borderLeft: '8px solid transparent',
                    borderRight: '8px solid transparent',
                    borderBottom: '8px solid #e0e0e0',
                  }}
                />
                <div
                  className="absolute w-0 h-0"
                  style={{
                    left: paymentMethodRef.current.offsetLeft + paymentMethodRef.current.offsetWidth / 2 - 8,
                    top: -7,
                    borderLeft: '8px solid transparent',
                    borderRight: '8px solid transparent',
                    borderBottom: '8px solid white',
                  }}
                />

                <div className="bg-white rounded-2xl p-4 shadow-lg border border-wise-border-neutral pointer-events-auto" style={{ width: '82%' }}>
                  <h3 className="text-base font-semibold text-wise-content-primary mb-2">
                    We've selected the best payment method for you
                  </h3>
                  <p className="text-sm text-wise-content-secondary leading-relaxed mb-3">
                    We automatically choose the payment method that offers you the best balance between speed and price.
                  </p>
                  <button
                    onClick={() => {
                      setShowFirstTimeTooltip(false);
                      setHasSeenTooltip(true);
                    }}
                    className="text-sm font-semibold text-wise-content-secondary underline"
                  >
                    Got it
                  </button>
                </div>
              </motion.div>
            )}
          </>
        )}
      </AnimatePresence>

      {/* Existing customer tooltip overlay - HIDDEN (can be re-enabled later) */}
      {/* <AnimatePresence>
        {showExistingCustomerTooltip && !newCustomerMode && (
          <>
            {/* Dark overlay with cutout */}
            {/* {paymentMethodRef.current && (
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
                className="absolute inset-0 z-50 pointer-events-auto"
                onClick={() => {
                  setShowExistingCustomerTooltip(false);
                  setHasSeenExistingCustomerTooltip(true);
                }}
              >
                <svg width="100%" height="100%" className="absolute inset-0">
                  <defs>
                    <mask id="spotlight-mask-existing">
                      <rect width="100%" height="100%" fill="white" />
                      <rect
                        x={paymentMethodRef.current.offsetLeft - 4}
                        y={paymentMethodRef.current.offsetTop - 4}
                        width={paymentMethodRef.current.offsetWidth + 8}
                        height={paymentMethodRef.current.offsetHeight + 8}
                        rx={paymentMethodRef.current.offsetHeight / 2 + 4}
                        ry={paymentMethodRef.current.offsetHeight / 2 + 4}
                        fill="black"
                      />
                    </mask>
                  </defs>
                  <rect width="100%" height="100%" fill="rgba(0, 0, 0, 0.6)" mask="url(#spotlight-mask-existing)" />
                </svg>
              </motion.div>
            )} */}

            {/* Tooltip */}
            {/* {paymentMethodRef.current && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3, delay: 0.1 }}
                className="absolute z-50 pointer-events-none flex justify-end px-4"
                style={{
                  top: paymentMethodRef.current.offsetTop + paymentMethodRef.current.offsetHeight + 16,
                  left: 0,
                  right: 0,
                }}
              >
                {/* Triangle pointer */}
                {/* <div
                  className="absolute w-0 h-0"
                  style={{
                    left: paymentMethodRef.current.offsetLeft + paymentMethodRef.current.offsetWidth / 2 - 8,
                    top: -8,
                    borderLeft: '8px solid transparent',
                    borderRight: '8px solid transparent',
                    borderBottom: '8px solid #e0e0e0',
                  }}
                />
                <div
                  className="absolute w-0 h-0"
                  style={{
                    left: paymentMethodRef.current.offsetLeft + paymentMethodRef.current.offsetWidth / 2 - 8,
                    top: -7,
                    borderLeft: '8px solid transparent',
                    borderRight: '8px solid transparent',
                    borderBottom: '8px solid white',
                  }}
                /> */}

                {/* <div className="bg-white rounded-2xl p-4 shadow-lg border border-wise-border-neutral pointer-events-auto" style={{ width: '82%' }}>
                  <h3 className="text-base font-semibold text-wise-content-primary mb-2">
                    We've combined currency and payment method
                  </h3>
                  <p className="text-sm text-wise-content-secondary leading-relaxed mb-3">
                    Since your payment options depend on the currency you choose, they now live together. Tap to update either one.
                  </p>
                  <button
                    onClick={() => {
                      setShowExistingCustomerTooltip(false);
                      setHasSeenExistingCustomerTooltip(true);
                    }}
                    className="text-sm font-semibold text-wise-content-secondary underline"
                  >
                    Got it
                  </button>
                </div>
              </motion.div>
            )} */}
          {/* </>
        )}
      </AnimatePresence> */}
    </motion.div>
  );
}
