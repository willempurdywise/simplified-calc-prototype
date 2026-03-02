import React, { useState, useEffect } from 'react';
import { X, Landmark, CreditCard, Smartphone, Globe, Wallet } from 'lucide-react';
import Button from '@/app/components/Button';
import Image from 'next/image';
import { getAvailablePaymentMethods, WISE_BALANCES } from '@/app/utils/paymentMethodSelection';

interface PaymentMethod {
  id: string;
  name: string;
  icon: React.ReactNode;
  fee: string;
  arrivalTime: string;
}

interface PaymentMethodViewProps {
  selectedMethodId: string;
  currency: string;
  amount: number;
  onSelectMethod: (methodId: string) => void;
  onBack: () => void;
}

// Map payment method names to IDs
const getPaymentMethodId = (name: string): string => {
  return name.toLowerCase().replace(/\s+/g, '-').replace(/\//g, '');
};

// Get icon for payment method
const getPaymentMethodIcon = (name: string): React.ReactNode => {
  const iconMap: Record<string, React.ReactNode> = {
    'wise-balance': <Wallet className="h-5 w-5 text-wise-content-secondary" />,
    'pisp': <Landmark className="h-5 w-5 text-wise-content-secondary" />,
    'bank-transfer': <Landmark className="h-5 w-5 text-wise-content-secondary" />,
    'debit-card': <CreditCard className="h-5 w-5 text-wise-content-secondary" />,
    'apple-pay-google-pay': <Smartphone className="h-5 w-5 text-wise-content-secondary" />,
    'credit-card': <CreditCard className="h-5 w-5 text-wise-content-secondary" />,
    'direct-debit': <Landmark className="h-5 w-5 text-wise-content-secondary" />,
    'ach': <Landmark className="h-5 w-5 text-wise-content-secondary" />,
    'swift': <Globe className="h-5 w-5 text-wise-content-secondary" />,
    'sofort': <Landmark className="h-5 w-5 text-wise-content-secondary" />,
    'ideal': <Landmark className="h-5 w-5 text-wise-content-secondary" />,
    'trustly': <Landmark className="h-5 w-5 text-wise-content-secondary" />,
    'payid': <Smartphone className="h-5 w-5 text-wise-content-secondary" />,
  };

  const id = getPaymentMethodId(name);
  return iconMap[id] || <Landmark className="h-5 w-5 text-wise-content-secondary" />;
};

// Get mock fee and arrival time
const getMockFeeAndTime = (name: string, currency: string): { fee: string; arrivalTime: string } => {
  if (name === 'Wise Balance') {
    return { fee: '0.00 ' + currency, arrivalTime: 'instantly' };
  }
  if (name.includes('card') || name.includes('Pay')) {
    return { fee: '2.09 ' + currency, arrivalTime: 'in 10 hours' };
  }
  return { fee: '1.44 ' + currency, arrivalTime: 'in 10 hours' };
};

export function PaymentMethodView({ selectedMethodId, currency, amount, onSelectMethod, onBack }: PaymentMethodViewProps) {
  const [filter, setFilter] = useState<'all' | 'cheapest'>('all');
  const [paymentMethods, setPaymentMethods] = useState<PaymentMethod[]>([]);

  // Update payment methods when currency or amount changes
  useEffect(() => {
    const availableMethods = getAvailablePaymentMethods(currency, amount);
    const methods: PaymentMethod[] = availableMethods.map(name => {
      const { fee, arrivalTime } = getMockFeeAndTime(name, currency);
      return {
        id: getPaymentMethodId(name),
        name,
        icon: getPaymentMethodIcon(name),
        fee,
        arrivalTime,
      };
    });
    setPaymentMethods(methods);
  }, [currency, amount]);

  return (
    <div className="h-full bg-wise-background-screen flex flex-col">
      {/* Header */}
      <div className="px-4 py-4 flex justify-start items-center">
        <Button variant="neutral-grey" size="large" iconOnly onClick={onBack}>
          <X className="h-6 w-6" />
        </Button>
      </div>

      {/* Title */}
      <div className="px-4 py-4">
        <h2 className="font-wise text-3xl uppercase font-extrabold text-wise-content-primary leading-tight">
          Choose how to pay
        </h2>
      </div>

      {/* Filter Tabs */}
      <div className="px-4 mb-4 flex gap-2">
        <button
          onClick={() => setFilter('all')}
          className={`px-4 py-2 rounded-full font-semibold text-sm transition-colors ${
            filter === 'all'
              ? 'bg-wise-interactive-primary text-wise-base-light'
              : 'bg-white border border-wise-border-neutral text-wise-content-primary'
          }`}
        >
          All
        </button>
        <button
          onClick={() => setFilter('cheapest')}
          className={`px-4 py-2 rounded-full font-semibold text-sm transition-colors ${
            filter === 'cheapest'
              ? 'bg-wise-interactive-primary text-wise-base-light'
              : 'bg-white border border-wise-border-neutral text-wise-content-primary'
          }`}
        >
          Cheapest
        </button>
      </div>

      {/* Payment Methods List */}
      <div className="flex-1 overflow-y-auto px-4 pb-6">
        <div className="border-t border-wise-border-neutral">
          {paymentMethods.map((method) => (
            <button
              key={method.id}
              onClick={() => onSelectMethod(method.id)}
              className="w-full flex items-center gap-4 py-4 border-b border-wise-border-neutral hover:bg-wise-background-neutral transition-colors"
            >
              <div className="w-12 h-12 bg-wise-background-neutral rounded-full flex items-center justify-center flex-shrink-0">
                {method.icon}
              </div>
              <div className="flex-1 text-left">
                <p className="font-semibold text-wise-content-primary mb-1">{method.name}</p>
                <p className="text-sm text-wise-content-secondary">
                  <span className="font-medium">{method.fee}</span> fee • Should arrive <span className="font-semibold">{method.arrivalTime}</span>
                </p>
              </div>
              <svg
                width="20"
                height="20"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="text-wise-content-tertiary flex-shrink-0"
              >
                <path d="M9 18l6-6-6-6" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            </button>
          ))}
        </div>

        {/* Unavailable Methods */}
        <div className="mt-6">
          <h4 className="text-wise-content-tertiary font-medium mb-3">Unavailable methods</h4>
        </div>
      </div>
    </div>
  );
}
