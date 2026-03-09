import React, { useState } from 'react';
import { ArrowLeft, Lock, Clock, ReceiptText, ChevronRight, X } from 'lucide-react';
import Button from '@/app/components/Button';
import { RecipientProfile } from '@/app/utils/recipientData';
import Image from 'next/image';
import { WiseQuote, formatAmount } from '@/app/utils/wiseApiService';

interface ReviewViewProps {
  recipient: RecipientProfile | null;
  fromAmount: string;
  toAmount: string;
  fromCurrency: string;
  toCurrency: string;
  paymentMethodId: string;
  quote: WiseQuote | null;
  onContinue: () => void;
  onBack: () => void;
}

export function ReviewView({
  recipient,
  fromAmount,
  toAmount,
  fromCurrency,
  toCurrency,
  paymentMethodId,
  quote,
  onContinue,
  onBack,
}: ReviewViewProps) {
  const [showFeesModal, setShowFeesModal] = useState(false);
  const [showPaymentModal, setShowPaymentModal] = useState(false);
  const [showScheduleModal, setShowScheduleModal] = useState(false);
  const [feesTab, setFeesTab] = useState<'breakdown' | 'comparison'>('breakdown');

  const exchangeRate = quote?.rate || 1.3568;
  const fee = quote?.fee || 1.44;
  const paymentMethodName = paymentMethodId === 'barclays' ? 'Barclays' : 'Bank transfer';
  const estimatedDelivery = quote?.deliveryEstimate || 'in 10 hours';

  return (
    <>
      <div className="h-full bg-wise-background-screen flex flex-col">
        {/* Header */}
        <div className="px-4 py-4 flex justify-between items-center">
          <Button variant="neutral-grey" size="medium" iconOnly onClick={onBack}>
            <ArrowLeft className="h-5 w-5" />
          </Button>

          <div className="flex items-center gap-2 bg-wise-background-neutral px-4 py-2 rounded-full">
            <Lock className="h-4 w-4 text-wise-content-tertiary" />
            <span className="text-sm font-medium text-wise-content-primary">
              1 {fromCurrency} = {exchangeRate} {toCurrency}
            </span>
            <ChevronRight className="h-4 w-4 text-wise-content-tertiary" />
          </div>
        </div>

        {/* Review Content */}
        <div className="flex-1 overflow-y-auto px-4 py-4">
          {/* You send */}
          <div className="mb-4">
            <label className="text-sm text-wise-content-tertiary mb-2 block">You send exactly</label>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-3 py-2 bg-wise-interactive-neutral-grey-mid rounded-full">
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
              <div className="flex-1 text-5xl font-bold text-wise-green-forest font-wise">
                {parseFloat(fromAmount).toFixed(2)}
              </div>
            </div>
          </div>

          {/* Recipient gets */}
          <div className="mb-8">
            <label className="text-sm text-wise-content-secondary mb-2 block">
              {recipient?.name || 'Recipient'} gets
            </label>
            <div className="flex items-center gap-3">
              <button className="flex items-center gap-2 px-3 py-2 bg-wise-interactive-neutral-grey-mid rounded-full">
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
              <div className="flex-1 text-5xl font-bold text-wise-green-forest font-wise">
                {parseFloat(toAmount).toFixed(2)}
              </div>
            </div>
          </div>

          {/* Divider */}
          <div className="border-t border-wise-border-neutral mb-6"></div>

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
              Reference for {recipient?.name || 'Recipient'} (optional)
            </label>
            <input
              type="text"
              className="w-full px-4 py-3 border border-wise-interactive-secondary rounded-xl text-wise-content-primary focus:border-wise-interactive-primary"
              placeholder=""
            />
          </div>
        </div>

        {/* Continue Button */}
        <div className="px-4 pb-6">
          <Button variant="primary" size="large" onClick={onContinue} className="w-full">
            Continue
          </Button>
        </div>
      </div>

      {/* Fees Modal */}
      {showFeesModal && (
        <div className="absolute inset-0 bg-black bg-opacity-40 flex items-end z-50">
          <div className="bg-white w-full rounded-t-3xl p-6 max-h-[80vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex justify-between items-start mb-6">
              <h2 className="font-wise text-3xl uppercase font-extrabold text-wise-content-primary">
                TOTAL FEES
              </h2>
              <button onClick={() => setShowFeesModal(false)} className="p-2 hover:bg-wise-background-neutral rounded-full">
                <X className="h-6 w-6 text-wise-content-primary" />
              </button>
            </div>

            {/* Tabs */}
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

            {/* Breakdown Content */}
            {feesTab === 'breakdown' && (
              <div className="space-y-4">
                <div className="flex justify-between py-3">
                  <span className="text-wise-content-secondary">You send</span>
                  <span className="font-semibold text-wise-content-primary">{formatAmount(parseFloat(fromAmount), fromCurrency)}</span>
                </div>
                <div className="border-t border-wise-border-neutral pt-3">
                  <div className="flex justify-between py-2">
                    <span className="text-wise-content-secondary">Our fee</span>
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

            {/* Comparison Content */}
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
    </>
  );
}
