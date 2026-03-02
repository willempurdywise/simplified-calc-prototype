import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { X, Check, ChevronRight } from 'lucide-react';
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
  onSelect: (methodId: string) => void;
  onClose: () => void;
  mode?: 'standard' | 'new-customer'; // New customer mode shows generic payment methods only
  amount?: number; // Amount for calculating fees in new customer mode
  onCurrencyChange?: (currency: string) => void; // Callback when currency changes in new customer mode
}

export function PaymentMethodSelector({
  selectedMethodId,
  currency,
  onSelect,
  onClose,
  mode = 'standard',
  amount = 0,
  onCurrencyChange,
}: PaymentMethodSelectorProps) {
  // Determine which tab should be active by default
  // Default to Wise unless an external method is already selected
  const allMethods = getAllPaymentMethods();
  const selectedMethod = allMethods.find(m => m.id === selectedMethodId);
  const defaultTab = selectedMethod?.type === 'external' ? 'external' : 'wise';

  const [activeTab, setActiveTab] = useState<'wise' | 'external'>(defaultTab);
  const [selectedCurrencyFilter, setSelectedCurrencyFilter] = useState<string>(currency);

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

  const handleSelect = (methodId: string) => {
    onSelect(methodId);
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
        <Button variant="neutral-grey" size="large" iconOnly onClick={onClose}>
          <X className="h-6 w-6" />
        </Button>
      </div>

      {/* Title - Centered */}
      <div className="px-6 pb-6 flex-shrink-0 text-center">
        <h2 className="font-wise text-3xl uppercase font-extrabold text-wise-content-primary">
          CHOOSE HOW TO PAY
        </h2>
      </div>

        {/* Currency Pills - Show in new customer mode */}
        {mode === 'new-customer' && (
          <div className="px-6 pb-4 flex-shrink-0">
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
                  className={`px-4 py-2 rounded-full text-sm font-medium transition-colors ${
                    selectedCurrencyFilter === curr
                      ? 'bg-wise-interactive-primary text-white'
                      : 'bg-wise-background-neutral text-wise-content-secondary hover:bg-wise-interactive-neutral-grey-light'
                  }`}
                >
                  {curr}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Tabs - Only show in standard mode */}
        {mode === 'standard' && (
          <div className="px-6 pb-4 flex-shrink-0">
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
                External
              </button>
            </div>
          </div>
        )}

        {/* Currency Filter Pills - Only show on External tab in standard mode */}
        {mode === 'standard' && activeTab === 'external' && (
          <div className="px-6 pb-4 flex-shrink-0">
            <div className="flex items-center gap-2">
              {availableCurrencies.slice(0, 3).map((curr) => (
                <button
                  key={curr}
                  onClick={() => setSelectedCurrencyFilter(curr)}
                  className={`px-3 py-1.5 rounded-full text-sm font-medium transition-colors ${
                    selectedCurrencyFilter === curr
                      ? 'bg-wise-interactive-primary text-white'
                      : 'bg-wise-background-neutral text-wise-content-secondary hover:bg-wise-interactive-neutral-grey-light'
                  }`}
                >
                  {curr}
                </button>
              ))}
              {availableCurrencies.length > 3 && (
                <button
                  className="px-3 py-1.5 rounded-full text-sm font-medium bg-wise-background-neutral text-wise-content-secondary hover:bg-wise-interactive-neutral-grey-light transition-colors"
                >
                  ...
                </button>
              )}
            </div>
          </div>
        )}

        {/* Method List */}
        <div className="flex-1 overflow-y-auto px-6 pb-6">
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
                // External methods list
                <div className="space-y-2">
                  {currentMethods.length > 0 ? (
                    currentMethods.map((method) => (
                      <PaymentMethodItem
                        key={method.id}
                        method={method}
                        isSelected={method.id === selectedMethodId}
                        onSelect={handleSelect}
                      />
                    ))
                  ) : (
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
      <div className="w-10 h-10 rounded-full overflow-hidden flex-shrink-0">
        <Image
          src={getFlagPath(currency)}
          alt={currency}
          width={40}
          height={40}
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
              className={`w-full flex items-center justify-between py-3 px-3 rounded-lg transition-colors ${
                isSelected
                  ? 'bg-wise-green-light'
                  : 'hover:bg-wise-background-neutral'
              }`}
            >
              <div className="flex items-center gap-3">
                {getAccountIcon(method)}
                <div className="text-left">
                  <p className="font-semibold text-wise-content-primary">
                    {method.balance}
                  </p>
                </div>
              </div>
              {isSelected && (
                <div className="flex items-center justify-center w-6 h-6 bg-wise-interactive-primary rounded-full flex-shrink-0">
                  <Check className="h-4 w-4 text-white" />
                </div>
              )}
              {!isSelected && (
                <div className="flex items-center justify-center flex-shrink-0">
                  <ChevronRight className="h-5 w-5 text-wise-content-tertiary" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function PaymentMethodItem({ method, isSelected, onSelect, showGenericOnly = false }: PaymentMethodItemProps) {
  // Get generic icon based on payment method type
  const getGenericIcon = () => {
    if (method.icon === 'visa' || method.icon === 'mastercard' || method.paymentMethodName.toLowerCase().includes('card')) {
      return (
        <div className="w-6 h-6 bg-gray-700 rounded-full flex items-center justify-center">
          <span className="text-xs text-white font-bold">💳</span>
        </div>
      );
    }
    // Default generic icon
    return (
      <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center">
        <span className="text-xs text-white font-bold">
          {method.paymentMethodName.charAt(0)}
        </span>
      </div>
    );
  };

  return (
    <button
      onClick={() => onSelect(method.id)}
      className={`w-full flex items-center justify-between py-4 px-4 rounded-xl transition-colors ${
        isSelected
          ? 'bg-wise-interactive-neutral-grey-light border-2 border-wise-interactive-primary'
          : 'hover:bg-wise-background-neutral border-2 border-transparent'
      }`}
    >
      <div className="flex items-center gap-3">
        {/* Icon/Logo placeholder */}
        <div className="w-10 h-10 bg-wise-background-neutral rounded-full flex items-center justify-center flex-shrink-0">
          {showGenericOnly ? (
            getGenericIcon()
          ) : method.icon === 'wise' ? (
            <div className="w-6 h-6 bg-wise-green-forest rounded-full flex items-center justify-center">
              <span className="text-xs text-white font-bold">W</span>
            </div>
          ) : method.icon === 'barclays' ? (
            <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
              <span className="text-xs text-white font-bold">B</span>
            </div>
          ) : method.icon === 'hsbc' ? (
            <div className="w-6 h-6 bg-red-600 rounded-full flex items-center justify-center">
              <span className="text-xs text-white font-bold">H</span>
            </div>
          ) : method.icon === 'visa' || method.icon === 'mastercard' ? (
            <div className="w-6 h-6 bg-gray-700 rounded-full flex items-center justify-center">
              <span className="text-xs text-white font-bold">💳</span>
            </div>
          ) : (
            <div className="w-6 h-6 bg-gray-400 rounded-full flex items-center justify-center">
              <span className="text-xs text-white font-bold">
                {method.bankName.charAt(0)}
              </span>
            </div>
          )}
        </div>

        {/* Method Info */}
        <div className="text-left">
          <p className="font-semibold text-wise-content-primary">
            {showGenericOnly ? method.paymentMethodName : method.truncatedDisplay}
          </p>
          {!showGenericOnly && (
            <p className="text-sm text-wise-content-secondary">
              {method.paymentMethodName}
            </p>
          )}
        </div>
      </div>

      {/* Selected Indicator */}
      {isSelected && (
        <div className="flex items-center justify-center w-6 h-6 bg-wise-interactive-primary rounded-full flex-shrink-0">
          <Check className="h-4 w-4 text-white" />
        </div>
      )}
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

  return (
    <button
      onClick={() => onSelect(method.id)}
      className={`w-full flex items-center justify-between py-4 px-4 rounded-xl transition-colors ${
        isSelected
          ? 'bg-wise-interactive-neutral-grey-light border-2 border-wise-interactive-primary'
          : 'hover:bg-wise-background-neutral border-2 border-transparent'
      }`}
    >
      {/* Method Info */}
      <div className="text-left">
        <p className="font-semibold text-wise-content-primary">
          {method.name}
        </p>
        <p className="text-sm text-wise-content-secondary">
          Fee: {feeFormatted} • {method.deliveryTime}
        </p>
      </div>

      {/* Selected Indicator */}
      {isSelected && (
        <div className="flex items-center justify-center w-6 h-6 bg-wise-interactive-primary rounded-full flex-shrink-0">
          <Check className="h-4 w-4 text-white" />
        </div>
      )}
    </button>
  );
}
