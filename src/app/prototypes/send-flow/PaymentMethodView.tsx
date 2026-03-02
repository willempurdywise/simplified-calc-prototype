import React, { useState } from 'react';
import { X, Landmark, CreditCard, Smartphone, Globe } from 'lucide-react';
import Button from '@/app/components/Button';
import Image from 'next/image';

interface PaymentMethod {
  id: string;
  name: string;
  icon: React.ReactNode;
  fee: string;
  arrivalTime: string;
}

interface PaymentMethodViewProps {
  selectedMethodId: string;
  onSelectMethod: (methodId: string) => void;
  onBack: () => void;
}

const paymentMethods: PaymentMethod[] = [
  {
    id: 'barclays',
    name: 'Barclays',
    icon: <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
      <span className="text-xs text-white font-bold">B</span>
    </div>,
    fee: '1.44 GBP',
    arrivalTime: 'in 10 hours',
  },
  {
    id: 'bank-transfer',
    name: 'Bank transfer',
    icon: <Landmark className="h-5 w-5 text-wise-content-secondary" />,
    fee: '1.44 GBP',
    arrivalTime: 'in 10 hours',
  },
  {
    id: 'debit-card',
    name: 'Debit card',
    icon: <CreditCard className="h-5 w-5 text-wise-content-secondary" />,
    fee: '2.09 GBP',
    arrivalTime: 'in 10 hours',
  },
  {
    id: 'apple-pay',
    name: 'Apple Pay',
    icon: <Image src="/apple-pay.svg" alt="Apple Pay" width={40} height={20} className="object-contain" />,
    fee: '2.09 - 3.66 GBP',
    arrivalTime: 'in 10 hours',
  },
  {
    id: 'credit-card',
    name: 'Credit card',
    icon: <CreditCard className="h-5 w-5 text-wise-content-secondary" />,
    fee: '3.66 GBP',
    arrivalTime: 'in 10 hours',
  },
  {
    id: 'swift',
    name: 'Swift transfer',
    icon: <Globe className="h-5 w-5 text-wise-content-secondary" />,
    fee: '1.44 GBP',
    arrivalTime: 'by Tuesday, February 10',
  },
];

export function PaymentMethodView({ selectedMethodId, onSelectMethod, onBack }: PaymentMethodViewProps) {
  const [filter, setFilter] = useState<'all' | 'cheapest'>('all');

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
