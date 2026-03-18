import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, ChevronRight, CreditCard, Building2, Smartphone } from 'lucide-react';
import Image from 'next/image';
import Button from '@/app/components/Button';
import {
  PaymentMethodOption,
  getPaymentMethodsForCurrency,
  getAllPaymentMethods,
} from '@/app/utils/paymentMethodData';
import { getAllNewCustomerPaymentMethods, NewCustomerPaymentMethod } from '@/app/utils/newCustomerPaymentRules';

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
}

export function PaymentMethodSelector({
  selectedMethodId,
  currency,
  onSelect,
  onClose,
  mode = 'standard',
  amount = 0,
  onOtherCurrencyClick,
  onCurrencyChange,
  defaultTab: propDefaultTab,
  hideFees = false,
}: PaymentMethodSelectorProps) {
  // Determine which tab should be active by default
  // Default to Wise unless an external method is already selected
  const allMethods = getAllPaymentMethods();
  const selectedMethod = allMethods.find(m => m.id === selectedMethodId);
  const defaultTab = propDefaultTab || (selectedMethod?.type === 'external' ? 'external' : 'wise');

  const [activeTab, setActiveTab] = useState<'wise' | 'external'>(defaultTab);
  const [selectedCurrencyFilter, setSelectedCurrencyFilter] = useState<string>(currency);

  // Update activeTab when defaultTab prop changes (e.g., when reopening from "Other" flow)
  useEffect(() => {
    setActiveTab(defaultTab);
  }, [defaultTab]);

  // Update currency filter when currency or activeTab changes
  useEffect(() => {
    setSelectedCurrencyFilter(currency);
  }, [currency, activeTab]);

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
  const availableCurrencies = ['GBP', 'USD', 'EUR'];

  const getFlagPath = (currency: string): string => {
    switch (currency) {
      case 'GBP':
        return '/flags/United Kingdom.svg';
      case 'EUR':
        return '/flags/Euro.svg';
      case 'USD':
        return '/flags/United States.svg';
      default:
        return '/flags/United States.svg';
    }
  };

  const handleSelect = (methodId: string) => {
    // Pass the selected currency filter along with the method ID for external methods in Other tab
    onSelect(methodId, activeTab === 'external' ? selectedCurrencyFilter : undefined);
  };

  return (
    <div className="absolute inset-0 z-50">
      <motion.div
        initial={{ y: '100%' }}
        animate={{ y: 0 }}
        exit={{ y: '100%' }}
        transition={{ duration: 0.3, ease: [0.4, 0, 0.2, 1] }}
        className="absolute inset-0 bg-white overflow-hidden flex flex-col"
      >
      {/* Header - Close Button */}
      <div className="px-4 py-4 flex justify-start items-center flex-shrink-0">
        <Button variant="neutral-grey" size="medium" iconOnly onClick={onClose}>
          <X className="h-6 w-6" />
        </Button>
      </div>

      {/* Title - Centered */}
      <div className="px-4 pb-6 flex-shrink-0 text-center">
        <h2 className="font-wise text-3xl uppercase font-extrabold text-wise-content-primary">
          CHOOSE HOW TO PAY
        </h2>
      </div>

        {/* Currency Pills - Show in new customer mode */}
        {mode === 'new-customer' && (
          <>
            <div className="px-4 pb-4 flex-shrink-0">
              <p className="text-sm font-semibold text-wise-content-primary mb-2">Pay for transfer in</p>
              <div className="flex items-center gap-2">
                {availableCurrencies.map((curr) => (
                  <button
                    key={curr}
                    onClick={() => {
                      setSelectedCurrencyFilter(curr);
                      if (onCurrencyChange) {
                        onCurrencyChange(curr);
                      }
                    }}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all hover:bg-gray-200 flex items-center gap-1.5 ${
                      selectedCurrencyFilter === curr
                        ? 'text-wise-green-forest'
                        : 'bg-wise-background-neutral text-wise-content-secondary'
                    }`}
                    style={selectedCurrencyFilter === curr ? { backgroundColor: '#E2F6D5' } : undefined}
                  >
                    <Image
                      src={getFlagPath(curr)}
                      alt={curr}
                      width={16}
                      height={16}
                      className="rounded-sm"
                    />
                    {curr}
                    {selectedCurrencyFilter === curr && (
                      <Check className="w-3 h-3" />
                    )}
                  </button>
                ))}
                <button
                  onClick={() => onOtherCurrencyClick?.()}
                  className="px-3 py-1.5 rounded-full text-sm font-medium bg-wise-background-neutral text-wise-content-secondary transition-all hover:bg-gray-200 whitespace-nowrap"
                >
                  View all
                </button>
              </div>
            </div>
            <div className="px-4 py-2">
              <div className="border-t border-wise-border-neutral" />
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

        {/* Currency Filter Pills - Only show on External tab in standard mode */}
        {mode === 'standard' && activeTab === 'external' && (
          <>
            <div className="px-4 pb-4 flex-shrink-0">
              <p className="text-sm font-semibold text-wise-content-primary mb-2">Pay for transfer in</p>
              <div className="flex items-center gap-2">
                {availableCurrencies.map((curr) => (
                  <button
                    key={curr}
                    onClick={() => setSelectedCurrencyFilter(curr)}
                    className={`px-3 py-1.5 rounded-full text-sm font-medium transition-all hover:bg-gray-200 flex items-center gap-1.5 ${
                      selectedCurrencyFilter === curr
                        ? 'text-wise-green-forest'
                        : 'bg-wise-background-neutral text-wise-content-secondary'
                    }`}
                    style={selectedCurrencyFilter === curr ? { backgroundColor: '#E2F6D5' } : undefined}
                  >
                    <Image
                      src={getFlagPath(curr)}
                      alt={curr}
                      width={16}
                      height={16}
                      className="rounded-sm"
                    />
                    {curr}
                    {selectedCurrencyFilter === curr && (
                      <Check className="w-3 h-3" />
                    )}
                  </button>
                ))}
                <button
                  onClick={() => onOtherCurrencyClick?.()}
                  className="px-3 py-1.5 rounded-full text-sm font-medium bg-wise-background-neutral text-wise-content-secondary transition-all hover:bg-gray-200 whitespace-nowrap"
                >
                  View all
                </button>
              </div>
            </div>
            <div className="px-4 py-2">
              <div className="border-t border-wise-border-neutral" />
            </div>
          </>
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
              {mode === 'new-customer' ? (
                // New customer mode - show payment methods from rules with fees and delivery times
                <div className="space-y-2">
                  {newCustomerMethods.length > 0 ? (
                    newCustomerMethods.map((method) => (
                      <NewCustomerPaymentMethodItem
                        key={method.id}
                        method={method}
                        amount={amount}
                        isSelected={method.id === selectedMethodId}
                        onSelect={handleSelect}
                      />
                    ))
                  ) : (
                    <div className="text-center py-8 text-wise-content-tertiary">
                      No payment methods available
                    </div>
                  )}
                </div>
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
                    <div className="mb-4 mt-2 flex items-center gap-3 p-3 bg-wise-background-neutral rounded-xl">
                      <div className="flex-shrink-0 w-6 h-6 rounded-full bg-wise-content-secondary flex items-center justify-center">
                        <Image
                          src="/icons/info-icon.svg"
                          alt="Info"
                          width={16}
                          height={16}
                          style={{ filter: 'brightness(0) invert(1)' }}
                        />
                      </div>
                      <p className="text-sm text-wise-content-secondary flex-1">
                        Enter an amount to see your fees.
                      </p>
                    </div>
                  )}
                  {currentMethods.filter(m => m.saved).length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-wise-content-primary mb-3 pt-4">Saved</h3>
                      <div className="space-y-0">
                        {currentMethods.filter(m => m.saved).map((method) => (
                          <PaymentMethodItem
                            key={method.id}
                            method={method}
                            isSelected={method.id === selectedMethodId}
                            onSelect={handleSelect}
                            currency={selectedCurrencyFilter}
                            hideFees={hideFees}
                          />
                        ))}
                      </div>
                    </div>
                  )}
                  {currentMethods.filter(m => !m.saved).length > 0 && (
                    <div>
                      <h3 className="text-lg font-semibold text-wise-content-primary mb-3 pt-6">Available</h3>
                      <div className="space-y-0">
                        {currentMethods.filter(m => !m.saved).map((method) => (
                          <PaymentMethodItem
                            key={method.id}
                            method={method}
                            isSelected={method.id === selectedMethodId}
                            onSelect={handleSelect}
                            currency={selectedCurrencyFilter}
                            hideFees={hideFees}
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

function PaymentMethodItem({ method, isSelected, onSelect, showGenericOnly = false, currency, hideFees = false }: PaymentMethodItemProps) {
  // Determine which icon to show
  const getPaymentIcon = () => {
    const nameLower = method.paymentMethodName.toLowerCase();
    
    // If it's a saved method with a bank icon, try to load it
    if (method.icon && method.icon !== 'visa' && method.icon !== 'mastercard' && method.icon !== 'wise' && method.icon !== 'apple') {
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
      onClick={() => onSelect(method.id)}
      className={`w-full flex items-center justify-between gap-3 px-2 py-4 rounded-xl transition-all ${
        isSelected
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
          {!showGenericOnly && method.deliveryEstimate && (
            <p className="text-sm text-wise-content-secondary">
              {!hideFees && (() => {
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
}

function NewCustomerPaymentMethodItem({
  method,
  amount,
  isSelected,
  onSelect
}: NewCustomerPaymentMethodItemProps) {
  const fee = amount > 0 ? (amount * method.feePercent) / 100 : 0;
  const feeFormatted = fee > 0 ? `${method.feePercent}% (${fee.toFixed(2)})` : `${method.feePercent}%`;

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
          <p className="text-sm text-wise-content-secondary">
            {feeFormatted} • Arrives {method.deliveryTime}
          </p>
        </div>
      </div>

      {/* Chevron Indicator */}
      <div className="flex items-center justify-center flex-shrink-0">
        <ChevronRight className="h-5 w-5 text-wise-content-tertiary" />
      </div>
    </button>
  );
}
