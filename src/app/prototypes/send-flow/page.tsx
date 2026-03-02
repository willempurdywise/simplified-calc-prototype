'use client';

import React, { useState } from 'react';
import { LaunchpadView } from './LaunchpadView';
import { RecipientSelectionView } from './RecipientSelectionView';
import { CalculatorReviewView } from './CalculatorReviewView';
import { ScheduleView } from './ScheduleView';
import { RecipientProfile } from '@/app/utils/recipientData';
import { WiseQuote } from '@/app/utils/wiseApiService';

export type SendFlowStep = 'launchpad' | 'recipient' | 'calculator' | 'schedule';

export default function SendFlowPage() {
  const [currentStep, setCurrentStep] = useState<SendFlowStep>('launchpad');
  const [selectedRecipient, setSelectedRecipient] = useState<RecipientProfile | null>(null);
  const [fromAmount, setFromAmount] = useState('0');
  const [toAmount, setToAmount] = useState('0');
  const [fromCurrency, setFromCurrency] = useState('GBP');
  const [toCurrency, setToCurrency] = useState('USD');
  const [selectedPaymentMethod, setSelectedPaymentMethod] = useState<string>('barclays');
  const [currentQuote, setCurrentQuote] = useState<WiseQuote | null>(null);

  const handleStartSend = () => {
    setCurrentStep('recipient');
  };

  const handleSelectRecipient = (recipient: RecipientProfile) => {
    setSelectedRecipient(recipient);
    setCurrentStep('calculator');
  };

  const handleCalculatorComplete = (quote: WiseQuote | null) => {
    setCurrentQuote(quote);
    setCurrentStep('schedule');
  };

  const handleBack = () => {
    const stepOrder: SendFlowStep[] = ['launchpad', 'recipient', 'calculator', 'schedule'];
    const currentIndex = stepOrder.indexOf(currentStep);
    if (currentIndex > 0) {
      setCurrentStep(stepOrder[currentIndex - 1]);
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
      <div className="relative w-full max-w-md mx-auto" style={{ aspectRatio: '9/19.5', maxHeight: '90vh' }}>
        <div className="absolute inset-0 bg-black rounded-[3rem] shadow-2xl overflow-hidden">
          <div className="absolute inset-2 bg-white rounded-[2.5rem] overflow-hidden">
            {currentStep === 'launchpad' && (
              <LaunchpadView onStartSend={handleStartSend} />
            )}
            {currentStep === 'recipient' && (
              <RecipientSelectionView
                onSelectRecipient={handleSelectRecipient}
                onBack={handleBack}
              />
            )}
            {currentStep === 'calculator' && (
              <CalculatorReviewView
                recipient={selectedRecipient}
                fromAmount={fromAmount}
                toAmount={toAmount}
                fromCurrency={fromCurrency}
                toCurrency={toCurrency}
                onFromAmountChange={setFromAmount}
                onToAmountChange={setToAmount}
                onFromCurrencyChange={setFromCurrency}
                onToCurrencyChange={setToCurrency}
                onContinue={handleCalculatorComplete}
                onBack={handleBack}
              />
            )}
            {currentStep === 'schedule' && (
              <ScheduleView
                onConfirm={() => setCurrentStep('launchpad')}
                onSendNow={() => setCurrentStep('launchpad')}
                onBack={handleBack}
              />
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
