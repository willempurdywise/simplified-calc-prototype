import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, ChevronRight, CreditCard, Building2, Smartphone, ArrowRight, ArrowLeft } from 'lucide-react';
import Image from 'next/image';
import Button from '@/app/components/Button';
import {
  PaymentMethodOption,
  getPaymentMethodsForCurrency,
  getAllPaymentMethods,
} from '@/app/utils/paymentMethodData';
import { getAllNewCustomerPaymentMethods, NewCustomerPaymentMethod } from '@/app/utils/newCustomerPaymentRules';
import { CurrencySelector } from './CurrencySelector';
import { CURRENCIES as ALL_CURRENCIES } from '@/app/utils/currencyService';

interface PaymentMethodSelectorProps {
  selectedMethodId: string;
  currency: string;
  onSelect: (methodId: string, selectedCurrency?: string) => void;
  onClose: () => void;
  mode?: 'standard' | 'new-customer'; // New customer mode shows generic payment methods only
  amount?: number; // Amount for calculating fees in new customer mode
  onCurrencyChange?: (currency: string) => void; // Callback when currency changes in new customer mode
  defaultTab?: "wise" | "external"; // Force a specific tab to be active on open
  onOtherCurrencyClick?: () => void; // Callback when "Other" currency pill is clicked
  hideFees?: boolean; // Hide fee information when amount is 0
  onEnterAmountClick?: (currency: string) => void; // Callback when "Enter amount" is clicked in the info banner (passes selected currency)
  onCurrencyFromSelectorSelected?: (currency: string) => void; // Callback when currency is selected from full currency selector (for swapping third tab)
}

export function PaymentMethodSelector({
  selectedMethodId,
  currency,
  onSelect,
  onCurrencyFromSelectorSelected,
  onClose,
  mode = 'standard',
  amount = 0,
  onOtherCurrencyClick,
  onCurrencyChange,
  defaultTab: propDefaultTab,
  hideFees = false,
  onEnterAmountClick,
}: PaymentMethodSelectorProps) {
  // Determine which tab should be active by default
  // Default to Wise unless an external method is already selected
  const allMethods = getAllPaymentMethods();
  const selectedMethod = allMethods.find(m => m.id === selectedMethodId);
  const defaultTab = propDefaultTab || (selectedMethod?.type === 'external' ? 'external' : 'wise');

  const [activeTab, setActiveTab] = useState<'wise' | 'external'>(defaultTab);
  const [selectedCurrencyFilter, setSelectedCurrencyFilter] = useState<string>(currency);
  const [thirdCurrency, setThirdCurrency] = useState<string>('EUR'); // Dynamic third currency slot
  const [showCurrencySelector, setShowCurrencySelector] = useState(false);
  const [modalDirection, setModalDirection] = useState<'forward' | 'backward'>('forward');
  const manualCurrencySelection = useRef(false);

  // Update activeTab when defaultTab prop changes (e.g., when reopening from "Other" flow)
  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  // Update currency filter when currency changes (but not when manually selected)
  useEffect(() => {
    // Skip if user manually selected a currency
    if (manualCurrencySelection.current) {
      manualCurrencySelection.current = false; // Reset flag
      return;
    }

    console.log('PaymentMethodSelector: Setting selectedCurrencyFilter to:', currency);
    setSelectedCurrencyFilter(currency);

    // If the selected currency is not in the default tabs (GBP, USD), update the third slot
    if (currency !== 'GBP' && currency !== 'USD' && currency !== thirdCurrency) {
      setThirdCurrency(currency);
    }
  }, [currency, thirdCurrency]);

  // Reset currency filter when switching to External tab
  const handleTabChange = (tab: 'wise' | 'external') => {
    setActiveTab(tab);
    if (tab === 'external') {
      setSelectedCurrencyFilter(currency);
    }
  };

  // Get methods based on active tab, currency filter, and mode
  // For Wise methods, get ALL methods (not filtered by currency)
  const allWiseMethods = allMethods.filter(m => m.type === 'wise');
  const externalMethods = getPaymentMethodsForCurrency(selectedCurrencyFilter, 'external');

  // In new customer mode, get payment methods from the new customer rules
  const newCustomerMethods = mode === 'new-customer'
    ? getAllNewCustomerPaymentMethods(selectedCurrencyFilter)
    : [];

  // Group Wise methods by account name
  const groupedWiseMethods = allWiseMethods.reduce((acc, method) => {
    const accountName = method.accountName || 'Other';
    if (!acc[accountName]) {
      acc[accountName] = [];
    }
    acc[accountName].push(method);
    return acc;
  }, {} as Record<string, PaymentMethodOption[]>);

  const currentMethods = mode === 'new-customer'
    ? [] // We'll handle new customer methods separately
    : (activeTab === 'wise' ? allWiseMethods : externalMethods);

  // Available currencies for filter pills (for this prototype)
  // Third currency is dynamic and can be swapped via "View all"
  const availableCurrencies = ['GBP', 'USD', thirdCurrency];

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
      default:
        return '/flags/United States.svg';
    }
  };

  const handleSelect = (methodId: string) => {
    // Pass the selected currency filter along with the method ID for external methods in Other tab
    onSelect(methodId, activeTab === 'external' ? selectedCurrencyFilter : undefined);
  };

  const springTransition = {
    type: "spring" as const,
    stiffness: 400,
    damping: 40,
    mass: 0.8
  };

  const horizontalSlideVariants = {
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

  const handleOpenCurrencySelector = () => {
    setModalDirection('forward');
    setShowCurrencySelector(true);
  };

  const handleCloseCurrencySelector = () => {
    setModalDirection('backward');
    setShowCurrencySelector(false);
  };

  const handleCurrencySelect = (currency: { code: string }) => {
    console.log('Currency selected from View all:', currency.code);

    // Mark this as a manual selection to prevent useEffect override
    manualCurrencySelection.current = true;

    // Notify parent about currency change (for new customer mode)
    if (mode === 'new-customer' && onCurrencyChange) {
      onCurrencyChange(currency.code);
    }

    // If it's not in the default tabs (GBP, USD), update the third slot FIRST
    // This ensures the currency pill exists before we try to select it
    if (currency.code !== 'GBP' && currency.code !== 'USD' && currency.code !== thirdCurrency) {
      setThirdCurrency(currency.code);
    }

    // Update the selected currency filter to show payment methods for this currency
    setSelectedCurrencyFilter(currency.code);

    // Switch to External tab since we're selecting a currency (external payments are currency-specific)
    if (mode === 'standard') {
      setActiveTab('external');
    }

    // Slide back to payment method view
    setModalDirection('backward');
    setShowCurrencySelector(false);
  };

  return (
    <div className="absolute left-0 right-0 bottom-0 z-50" style={{ top: '44px' }}>
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        className="absolute inset-0 bg-white overflow-hidden flex flex-col"
        style={{ borderTopLeftRadius: '2.5rem', borderTopRightRadius: '2.5rem' }}
      >
        <div className="relative flex-1 overflow-hidden">
          <AnimatePresence mode="wait" initial={false} custom={modalDirection}>
            {!showCurrencySelector ? (
              <motion.div
                key="payment-method-view"
                custom={modalDirection}
                variants={horizontalSlideVariants}
                initial={modalDirection === 'backward' ? 'hiddenLeft' : 'visible'}
                animate="visible"
                exit="exitLeft"
                className="absolute inset-0 bg-white flex flex-col"
              >
      {/* Header - Close Button */}
      <div className="px-4 py-4 flex justify-start items-center flex-shrink-0">
        <Button variant="neutral-grey" size="medium" iconOnly onClick={onClose}>
          <X className="h-6 w-6" />
        </Button>
      </div>

      {/* Title - Left aligned */}
      <div className="px-4 pt-2 pb-4 text-left">
        <h1 className="text-wise-content-primary font-semibold" style={{ fontFamily: 'Inter, sans-serif', fontSize: '1.75rem', lineHeight: '2rem', letterSpacing: '-0.021em', textTransform: 'none' }}>
          Choose how to pay
        </h1>
      </div>

        {/* Currency Pills - Show in new customer mode */}
        {mode === 'new-customer' && (
          <>
            <div className="px-4 pb-4 flex-shrink-0">
              <div className="flex items-center justify-center gap-2">
                {availableCurrencies.map((curr) => (
                  <button
                    key={curr}
                    onClick={() => {
                      setSelectedCurrencyFilter(curr);
                      if (onCurrencyChange) {
                        onCurrencyChange(curr);
                      }
                    }}
                    className={`flex flex-col items-center gap-2 pb-2 pt-4 rounded-2xl flex-1 max-w-[104px] transition-all ${
                      selectedCurrencyFilter === curr
                        ? 'bg-wise-interactive-neutral-hover'
                        : 'bg-transparent hover:bg-wise-background-neutral'
                    }`}
                  >
                    <div className="w-14 h-14 rounded-full overflow-hidden flex items-center justify-center border-[1.167px] border-wise-border-neutral">
                      <Image
                        src={getFlagPath(curr)}
                        alt={curr}
                        width={56}
                        height={56}
                        className="object-cover"
                      />
                    </div>
                    <span className={`text-base font-semibold ${selectedCurrencyFilter === curr ? 'text-wise-interactive-primary' : 'text-wise-content-secondary'}`}>
                      {curr}
                    </span>
                  </button>
                ))}
                <button
                  onClick={handleOpenCurrencySelector}
                  className="flex flex-col items-center gap-2 pb-2 pt-4 rounded-2xl flex-1 max-w-[104px] transition-all bg-transparent hover:bg-wise-background-neutral"
                >
                  <div className="w-14 h-14 rounded-full flex items-center justify-center border-[1.167px] border-wise-border-neutral">
                    <ArrowRight className="w-7 h-7 text-wise-content-secondary" />
                  </div>
                  <span className="text-base font-semibold text-wise-content-secondary">
                    View all
                  </span>
                </button>
              </div>
            </div>
          </>
        )}

        {/* Tabs - Only show in standard mode */}
        {mode === 'standard' && (
          <div className="px-4 pb-4 flex-shrink-0">
            <div className="flex gap-2 bg-wise-interactive-neutral-grey-mid p-1 rounded-full">
              <button
                onClick={() => handleTabChange('wise')}
                className={`flex-1 px-4 py-2 rounded-full font-semibold text-sm transition-colors ${
                  activeTab === 'wise'
                    ? 'bg-white text-wise-content-primary shadow-sm'
                    : 'text-wise-content-secondary'
                }`}
              >
                Wise
              </button>
              <button
                onClick={() => handleTabChange('external')}
                className={`flex-1 px-4 py-2 rounded-full font-semibold text-sm transition-colors ${
                  activeTab === 'external'
                    ? 'bg-white text-wise-content-primary shadow-sm'
                    : 'text-wise-content-secondary'
                }`}
              >
                Other
              </button>
            </div>
          </div>
        )}

        {/* Method List */}
        <div className="flex-1 overflow-y-auto px-4 pb-6">
          <AnimatePresence mode="wait">
            <motion.div
              key={mode === 'new-customer' ? 'new-customer' : activeTab}
              initial={{ opacity: 0, x: activeTab === 'wise' ? -20 : 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: activeTab === 'wise' ? 20 : -20 }}
              transition={{ duration: 0.2 }}
            >
              {/* Currency selector - inline with method list animation */}
              {mode === 'standard' && activeTab === 'external' && (
                <div className="mb-4">
                  <div className="flex items-center justify-center gap-2">
                    {availableCurrencies.map((curr) => {
                      const isSelected = selectedCurrencyFilter === curr;
                      console.log(`Currency ${curr}: isSelected=${isSelected}, selectedCurrencyFilter=${selectedCurrencyFilter}`);
                      return (
                        <button
                          key={curr}
                          onClick={() => setSelectedCurrencyFilter(curr)}
                          className={`flex flex-col items-center gap-2 pb-2 pt-4 rounded-2xl flex-1 max-w-[104px] transition-all ${
                            isSelected
                              ? 'bg-wise-interactive-neutral-hover'
                              : 'bg-transparent hover:bg-wise-background-neutral'
                          }`}
                        >
                        <div className="w-14 h-14 rounded-full overflow-hidden flex items-center justify-center border-[1.167px] border-wise-border-neutral">
                          <Image
                            src={getFlagPath(curr)}
                            alt={curr}
                            width={56}
                            height={56}
                            className="object-cover"
                          />
                        </div>
                        <span className={`text-base font-semibold ${isSelected ? 'text-wise-interactive-primary' : 'text-wise-content-secondary'}`}>
                          {curr}
                        </span>
                      </button>
                      );
                    })}
                    <button
                      onClick={handleOpenCurrencySelector}
                      className="flex flex-col items-center gap-2 pb-2 pt-4 rounded-2xl flex-1 max-w-[104px] transition-all bg-transparent hover:bg-wise-background-neutral"
                    >
                      <div className="w-14 h-14 rounded-full flex items-center justify-center border-[1.167px] border-wise-border-neutral">
                        <ArrowRight className="w-7 h-7 text-wise-content-secondary" />
                      </div>
                      <span className="text-base font-semibold text-wise-content-secondary">
                        View all
                      </span>
                    </button>
                  </div>
                </div>
              )}
              {mode === 'new-customer' ? (
                hideFees ? (
                  // New customer mode with no amount - show enter amount banner + disabled available methods
                  <div className="space-y-0">
                    <div className="mb-4 mt-2 flex items-start gap-2 p-3 bg-wise-sentiment-warning rounded-2xl">
                      <div className="flex-shrink-0 w-6 h-6 flex items-center justify-center">
                        <Image src="/icons/warning-status.svg" alt="Warning" width={24} height={24} />
                      </div>
                      <div className="flex-1 flex flex-col gap-2">
                        <p className="text-sm text-wise-sentiment-warning-content leading-relaxed">
                          Enter amount to see fees and arrival times for saved and select payment methods
                        </p>
                        <button
                          onClick={() => {
                            onEnterAmountClick?.(selectedCurrencyFilter);
                            onClose();
                          }}
                          className="text-sm font-semibold text-wise-sentiment-warning-content underline text-left"
                        >
                          Enter amount
                        </button>
                      </div>
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-wise-content-primary mb-3 pt-4">Available for {selectedCurrencyFilter}</h3>
                      <div className="space-y-0">
                        {[
                          { id: 'generic-bank-transfer', name: 'Bank transfer', icon: 'bank-transfer' as const },
                          { id: 'generic-debit-card', name: 'Debit card', icon: 'card' as const },
                          { id: 'generic-credit-card', name: 'Credit card', icon: 'card' as const },
                          { id: 'generic-swift-transfer', name: 'Swift transfer', icon: 'globe' as const },
                        ].map((item) => (
                          <div
                            key={item.id}
                            className="w-full flex items-center justify-between gap-3 px-2 py-4 rounded-xl opacity-40"
                          >
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-full flex items-center justify-center bg-wise-interactive-neutral-grey flex-shrink-0">
                                {item.icon === 'bank-transfer' ? (
                                  <Image src="/icons/bank-transfer.svg" alt="Bank transfer" width={24} height={24} />
                                ) : item.icon === 'globe' ? (
                                  <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-wise-content-primary">
                                    <circle cx="12" cy="12" r="10"/>
                                    <line x1="2" y1="12" x2="22" y2="12"/>
                                    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                                  </svg>
                                ) : (
                                  <CreditCard className="h-5 w-5 text-wise-content-primary" />
                                )}
                              </div>
                              <p className="font-semibold text-wise-content-primary">{item.name}</p>
                            </div>
                            <div className="flex items-center justify-center flex-shrink-0">
                              <ChevronRight className="h-5 w-5 text-wise-content-tertiary" />
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>
                ) : (
                  // New customer mode with amount - show fixed payment methods
                  <div className="space-y-0">
                    {[
                      { id: 'bank_transfer', name: 'Bank transfer', icon: 'bank-transfer' as const, fee: `1.42 ${selectedCurrencyFilter}`, delivery: 'in seconds' },
                      { id: 'debit_card', name: 'Debit card', icon: 'card' as const, fee: `2.42 ${selectedCurrencyFilter}`, delivery: 'in seconds' },
                      { id: 'credit_card', name: 'Credit card', icon: 'card' as const, fee: `3.42 ${selectedCurrencyFilter}`, delivery: 'in seconds' },
                      { id: 'swift_transfer', name: 'Swift transfer', icon: 'globe' as const, fee: `4.42 ${selectedCurrencyFilter}`, delivery: 'by Tuesday' },
                    ].map((item) => (
                      <button
                        key={item.id}
                        onClick={() => handleSelect(item.id)}
                        className={`w-full flex items-center justify-between gap-3 px-2 py-4 rounded-xl transition-all ${
                          item.id === selectedMethodId
                            ? 'bg-wise-green-light'
                            : 'hover:bg-wise-background-neutral'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full flex items-center justify-center bg-wise-interactive-neutral-grey flex-shrink-0">
                            {item.icon === 'bank-transfer' ? (
                              <Image src="/icons/bank-transfer.svg" alt="Bank transfer" width={24} height={24} />
                            ) : item.icon === 'globe' ? (
                              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-wise-content-primary">
                                <circle cx="12" cy="12" r="10"/>
                                <line x1="2" y1="12" x2="22" y2="12"/>
                                <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>
                              </svg>
                            ) : (
                              <CreditCard className="h-5 w-5 text-wise-content-primary" />
                            )}
                          </div>
                          <div className="text-left">
                            <p className="font-semibold text-wise-content-primary">{item.name}</p>
                            <p className="text-sm text-wise-content-secondary">
                              {item.fee} fee • Should arrive {item.delivery}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center justify-center flex-shrink-0">
                          <ChevronRight className="h-5 w-5 text-wise-content-tertiary" />
                        </div>
                      </button>
                    ))}
                  </div>
                )
              ) : activeTab === 'wise' ? (
                // Grouped Wise accounts
                Object.keys(groupedWiseMethods).length > 0 ? (
                  <div className="space-y-4">
                    {Object.entries(groupedWiseMethods).map(([accountName, methods]) => (
                      <WiseAccountGroup
                        key={accountName}
                        accountName={accountName}
                        methods={methods}
                        selectedMethodId={selectedMethodId}
                        onSelect={handleSelect}
                      />
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-wise-content-tertiary">
                    No Wise accounts available for {currency}
                  </div>
                )
              ) : (
                // External methods list - grouped by saved/available
                <div className="space-y-0">
                  {/* Info banner when fees are hidden */}
                  {hideFees && (
                    <div className="mb-4 mt-2 flex items-start gap-2 p-3 bg-wise-sentiment-warning rounded-2xl">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-wise-sentiment-warning-primary flex items-center justify-center p-1">
                        <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
                          <path d="M8 4.66667V8M8 11.3333H8.00667M14.6667 8C14.6667 11.6819 11.6819 14.6667 8 14.6667C4.3181 14.6667 1.33333 11.6819 1.33333 8C1.33333 4.3181 4.3181 1.33333 8 1.33333C11.6819 1.33333 14.6667 4.3181 14.6667 8Z" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                        </svg>
                      </div>
                      <div className="flex-1 flex flex-col gap-2">
                        <p className="text-sm text-wise-sentiment-warning-content leading-relaxed">
                          Enter amount to see fees and arrival times for saved methods
                        </p>
                        <button
                          onClick={() => {
                            onEnterAmountClick?.(selectedCurrencyFilter);
                            onClose();
                          }}
                          className="text-sm font-semibold text-wise-sentiment-warning-content underline text-left"
                        >
                          Enter amount
                        </button>
                      </div>
                    </div>
                  )}
                  {currentMethods.filter(m => m.saved).length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-wise-content-primary mb-3 pt-4">Saved for {selectedCurrencyFilter}</h3>
                      <div className="space-y-0">
                        {currentMethods.filter(m => m.saved).map((method) => (
                          <PaymentMethodItem
                            key={method.id}
                            method={method}
                            isSelected={method.id === selectedMethodId}
                            onSelect={handleSelect}
                            currency={selectedCurrencyFilter}
                            hideFees={hideFees}
                            disabled={hideFees}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  {currentMethods.filter(m => !m.saved).length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-wise-content-primary mb-3 pt-6">Available {selectedCurrencyFilter}</h3>
                      <div className="space-y-0">
                        {currentMethods.filter(m => !m.saved).map((method) => (
                          <PaymentMethodItem
                            key={method.id}
                            method={method}
                            isSelected={method.id === selectedMethodId}
                            onSelect={handleSelect}
                            currency={selectedCurrencyFilter}
                            hideFees={hideFees}
                            disabled={hideFees}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  {currentMethods.length === 0 && (
                    <div className="text-center py-8 text-wise-content-tertiary">
                      No payment methods available for {selectedCurrencyFilter}
                    </div>
                  )}
                </div>
              )}
              </motion.div>
          </AnimatePresence>
        </div>
              </motion.div>
            ) : (
              <motion.div
                key="currency-selector-view"
                custom={modalDirection}
                variants={horizontalSlideVariants}
                initial="hiddenRight"
                animate="visible"
                exit="exitRight"
                className="absolute inset-0 bg-white flex flex-col"
              >
                <CurrencySelector
                  onCurrencySelect={handleCurrencySelect}
                  onClose={handleCloseCurrencySelector}
                  animationDirection="up"
                  disableAnimations={true}
                  useBackIcon={true}
                  overlayMode={false}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </motion.div>
    </div>
  );
}

interface PaymentMethodItemProps {
  method: PaymentMethodOption;
  isSelected: boolean;
  onSelect: (methodId: string) => void;
  showGenericOnly?: boolean; // Show only generic payment method name, not bank details
  currency?: string; // Selected currency for displaying the correct fee
  hideFees?: boolean; // Hide fee information
  disabled?: boolean; // Disable interaction and grey out
}

interface WiseAccountGroupProps {
  accountName: string;
  methods: PaymentMethodOption[];
  selectedMethodId: string;
  onSelect: (methodId: string) => void;
}

function WiseAccountGroup({ accountName, methods, selectedMethodId, onSelect }: WiseAccountGroupProps) {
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
      default:
        return '/flags/United States.svg';
    }
  };

  const getAccountIcon = (method: PaymentMethodOption) => {
    const currency = method.currencies[0];

    // All accounts now just show the currency flag
    return (
      <div className="w-8 h-8 rounded-full overflow-hidden flex-shrink-0">
        <Image
          src={getFlagPath(currency)}
          alt={currency}
          width={32}
          height={32}
        />
      </div>
    );
  };

  return (
    <div className="border border-wise-border-neutral rounded-2xl p-4">
      <h3 className="text-lg font-semibold text-wise-content-primary mb-3">{accountName}</h3>
      <div className="space-y-0">
        {methods.map((method) => {
          const isSelected = method.id === selectedMethodId;
          return (
            <button
              key={method.id}
              onClick={() => onSelect(method.id)}
              className={`w-full flex items-center justify-between py-3 rounded-lg ${
                isSelected
                  ? 'bg-wise-green-light'
                  : ''
              }`}
            >
              <div className="flex items-center gap-3">
                {getAccountIcon(method)}
                <div className="text-left">
                  <p className="font-medium text-wise-content-primary">
                    {method.balance}
                  </p>
                </div>
              </div>
              <div className="flex items-center justify-center flex-shrink-0">
                <ChevronRight className="h-5 w-5 text-wise-content-tertiary" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PaymentMethodItem({ method, isSelected, onSelect, showGenericOnly = false, currency, hideFees = false, disabled = false }: PaymentMethodItemProps) {
  // Determine which icon to show
  const getPaymentIcon = () => {
    const nameLower = method.paymentMethodName.toLowerCase();
    
    // If it's a saved method with a bank icon, try to load it
    if (method.icon && method.icon !== 'visa' && method.icon !== 'mastercard' && method.icon !== 'wise' && method.icon !== 'apple' && method.icon !== 'building2') {
      // Determine country folder based on currency
      const currencyToFolder: Record<string, string> = {
        'GBP': 'uk',
        'USD': 'us',
        'EUR': 'ger', // Default to UK for EUR
      };
      const folder = currencyToFolder[currency] || 'uk';
      const iconPath = `/banks/${folder}/${method.icon}.webp`;
      
      return (
        <div className="w-10 h-10 rounded-full overflow-hidden flex items-center justify-center bg-white border border-wise-border-neutral flex-shrink-0">
          <Image
            src={iconPath}
            alt={method.bankName || method.paymentMethodName}
            width={40}
            height={40}
            className="object-contain"
          />
        </div>
      );
    }
    
    // Use Lucide icons for generic payment methods
    if (nameLower.includes('apple')) {
      return (
        <div className="w-10 h-10 rounded-full flex items-center justify-center bg-wise-interactive-neutral-grey flex-shrink-0">
          <Image
            src="/apple-pay.svg"
            alt="Apple Pay"
            width={24}
            height={24}
            className="object-contain"
          />
        </div>
      );
    }
    
    if (nameLower.includes('card') || nameLower.includes('debit') || nameLower.includes('credit')) {
      return (
        <div className="w-10 h-10 rounded-full flex items-center justify-center bg-wise-interactive-neutral-grey flex-shrink-0">
          <CreditCard className="h-5 w-5 text-wise-content-primary" />
        </div>
      );
    }
    
    // Default to bank/building icon for bank transfers
    return (
      <div className="w-10 h-10 rounded-full flex items-center justify-center bg-wise-interactive-neutral-grey flex-shrink-0">
        <Building2 className="h-5 w-5 text-wise-content-primary" />
      </div>
    );
  };


  return (
    <button
      onClick={() => !disabled && onSelect(method.id)}
      disabled={disabled}
      className={`w-full flex items-center justify-between gap-3 px-2 py-4 rounded-xl transition-all ${
        disabled
          ? 'opacity-40 cursor-default'
          : isSelected
            ? 'bg-wise-green-light'
            : 'hover:bg-wise-background-neutral'
      }`}>
      <div className="flex items-center gap-3">
        {/* Icon/Logo */}
        {method.icon === 'wise' ? (
          <div className="w-10 h-10 bg-wise-green-forest rounded-full flex items-center justify-center flex-shrink-0">
            <span className="text-xs text-white font-bold">W</span>
          </div>
        ) : (
          getPaymentIcon()
        )}

        {/* Method Info */}
        <div className="text-left">
          <p className="font-semibold text-wise-content-primary">
            {method.bankName || method.paymentMethodName}
          </p>
          {!showGenericOnly && !hideFees && method.deliveryEstimate && (
            <p className="text-sm text-wise-content-secondary">
              {(() => {
                const displayFee = method.fees && currency ? method.fees[currency] : method.fee;
                return displayFee ? `${displayFee} fee • ` : '';
              })()}
              Arrives {method.deliveryEstimate}
            </p>
          )}
        </div>
      </div>

      {/* Chevron Indicator */}
      <div className="flex items-center justify-center flex-shrink-0">
        <ChevronRight className="h-5 w-5 text-wise-content-tertiary" />
      </div>
    </button>
  );
}

interface NewCustomerPaymentMethodItemProps {
  method: NewCustomerPaymentMethod;
  amount: number;
  isSelected: boolean;
  onSelect: (methodId: string) => void;
  displayFee?: string;
  displayDelivery?: string;
  currency?: string;
}

function NewCustomerPaymentMethodItem({
  method,
  amount,
  isSelected,
  onSelect,
  displayFee,
  displayDelivery,
  currency = 'GBP',
}: NewCustomerPaymentMethodItemProps) {

  // Get icon based on payment method name
  const getPaymentIcon = () => {
    const nameLower = method.name.toLowerCase();

    if (nameLower.includes('apple')) {
      return (
        <div className="w-10 h-10 rounded-full flex items-center justify-center bg-wise-interactive-neutral-grey flex-shrink-0">
          <Image
            src="/apple-pay.svg"
            alt="Apple Pay"
            width={24}
            height={24}
            className="object-contain"
          />
        </div>
      );
    }
    
    if (nameLower.includes('card') || nameLower.includes('debit') || nameLower.includes('credit')) {
      return (
        <div className="w-10 h-10 rounded-full flex items-center justify-center bg-wise-interactive-neutral-grey flex-shrink-0">
          <CreditCard className="h-5 w-5 text-wise-content-primary" />
        </div>
      );
    }
    
    // Default to bank/building icon for bank transfers
    return (
      <div className="w-10 h-10 rounded-full flex items-center justify-center bg-wise-interactive-neutral-grey flex-shrink-0">
        <Building2 className="h-5 w-5 text-wise-content-primary" />
      </div>
    );
  };


  return (
    <button
      onClick={() => onSelect(method.id)}
      className={`w-full flex items-center justify-between gap-3 px-2 py-4 rounded-xl transition-all ${
        isSelected
          ? 'bg-wise-green-light'
          : 'hover:bg-wise-background-neutral'
      }`}>
      <div className="flex items-center gap-3">
        {/* Icon/Logo */}
        {getPaymentIcon()}

        {/* Method Info */}
        <div className="text-left">
          <p className="font-semibold text-wise-content-primary">
            {method.name}
          </p>
          {amount > 0 && (
            <p className="text-sm text-wise-content-secondary">
              {displayFee || `${method.feePercent}%`} fee • Arrives {displayDelivery || method.deliveryTime}
            </p>
          )}
        </div>
      </div>

      {/* Chevron Indicator */}
      <div className="flex items-center justify-center flex-shrink-0">
        <ChevronRight className="h-5 w-5 text-wise-content-tertiary" />
      </div>
    </button>
  );
}
