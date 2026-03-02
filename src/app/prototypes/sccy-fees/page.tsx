'use client';

import React, { useState, useEffect } from 'react';
import { AnimatePresence } from 'framer-motion';
import { LaunchpadView } from './LaunchpadView';
import { RecipientSelectionView } from './RecipientSelectionView';
import { CalculatorReviewView } from './CalculatorReviewView';
import { ScheduleView } from './ScheduleView';
import { FlowVisualization } from './FlowVisualization';
import { RecipientProfile, getRecipientCurrency } from '@/app/utils/recipientData';
import { WiseQuote } from '@/app/utils/wiseApiService';
import { getBestPaymentMethodForRecipient } from '@/app/utils/paymentMethodData';

export type SendFlowStep = 'launchpad' | 'recipient' | 'calculator' | 'schedule';

export default function SendFlowPage() {
  const [currentStep, setCurrentStep] = useState<SendFlowStep>('launchpad');
  const [previousStep, setPreviousStep] = useState<SendFlowStep>('launchpad');
  const [direction, setDirection] = useState<'forward' | 'backward'>('forward');
  const [selectedRecipient, setSelectedRecipient] = useState<RecipientProfile | null>(null);
  const [fromAmount, setFromAmount] = useState('0');
  const [toAmount, setToAmount] = useState('0');
  const [fromCurrency, setFromCurrency] = useState('GBP');
  const [toCurrency, setToCurrency] = useState('USD');
  const [selectedPaymentMethodId, setSelectedPaymentMethodId] = useState<string>('wise-main-gbp');
  const [currentQuote, setCurrentQuote] = useState<WiseQuote | null>(null);
  const [showFlowVisualization, setShowFlowVisualization] = useState(false);
  const [referenceText, setReferenceText] = useState('');
  const [referenceText2, setReferenceText2] = useState('');
  const [newCustomerMode, setNewCustomerMode] = useState(false);

  const handleStartSend = () => {
    setDirection('forward');
    setPreviousStep(currentStep);
    setCurrentStep('recipient');
  };

  const handleSelectRecipient = (recipient: RecipientProfile) => {
    console.log('=== Selecting recipient:', recipient.name);
    setSelectedRecipient(recipient);

    // Reset amounts to 0
    setFromAmount('0');
    setToAmount('0');

    // Set the recipient's currency if available
    const recipientCurrency = getRecipientCurrency(recipient);
    console.log('Recipient currency:', recipientCurrency);

    if (recipientCurrency) {
      setToCurrency(recipientCurrency);

      // Select the best (cheapest) payment method for this recipient
      // Prioritizes same-currency Wise accounts for domestic transfers
      const bestPaymentMethod = getBestPaymentMethodForRecipient(recipientCurrency);
      console.log('Best payment method:', bestPaymentMethod);

      if (bestPaymentMethod) {
        setSelectedPaymentMethodId(bestPaymentMethod.id);
        console.log('Setting payment method:', bestPaymentMethod.id);

        // Also set the fromCurrency to match the payment method's currency
        if (bestPaymentMethod.currencies.length > 0) {
          const pmCurrency = bestPaymentMethod.currencies[0];
          console.log('Setting fromCurrency to:', pmCurrency);
          setFromCurrency(pmCurrency);
        }
      }
    }

    setDirection('forward');
    setPreviousStep(currentStep);
    setCurrentStep('calculator');
  };

  const handleCalculatorComplete = (quote: WiseQuote | null) => {
    setCurrentQuote(quote);
    setDirection('forward');
    setPreviousStep(currentStep);
    setCurrentStep('schedule');
  };

  const handleBack = () => {
    const stepOrder: SendFlowStep[] = ['launchpad', 'recipient', 'calculator', 'schedule'];
    const currentIndex = stepOrder.indexOf(currentStep);
    if (currentIndex > 0) {
      const newPreviousStep = stepOrder[currentIndex - 1];
      setDirection('backward');
      setPreviousStep(currentStep);
      setCurrentStep(newPreviousStep);

      // Reset calculator state when going back to launchpad
      if (newPreviousStep === 'launchpad') {
        setSelectedRecipient(null);
        setFromAmount('0');
        setToAmount('0');
        setFromCurrency('GBP');
        setToCurrency('USD');
        setSelectedPaymentMethodId('wise-main-gbp');
        setCurrentQuote(null);
      }
    }
  };

  // Keyboard shortcut for flow visualization (Shift + F)
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.shiftKey && event.key === 'F') {
        event.preventDefault();
        setShowFlowVisualization(prev => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  return (
    <>
      <div className="min-h-screen bg-gray-100 flex items-center justify-center p-4">
        <div className="relative w-full max-w-md mx-auto" style={{ aspectRatio: '9/19.5', maxHeight: '90vh' }}>
          <div className="absolute inset-0 bg-black rounded-[3rem] shadow-2xl overflow-hidden">
            <div className="absolute inset-2 bg-white rounded-[2.5rem] overflow-hidden">
              <AnimatePresence initial={false} custom={direction}>
                {currentStep === 'launchpad' && (
                  <LaunchpadView key="launchpad" onStartSend={handleStartSend} />
                )}
                {currentStep === 'recipient' && (
                  <RecipientSelectionView
                    key="recipient"
                    direction={direction}
                    onSelectRecipient={handleSelectRecipient}
                    onBack={handleBack}
                  />
                )}
                {currentStep === 'calculator' && (
                  <CalculatorReviewView
                    key="calculator"
                    direction={direction}
                    recipient={selectedRecipient}
                    fromAmount={fromAmount}
                    toAmount={toAmount}
                    fromCurrency={fromCurrency}
                    toCurrency={toCurrency}
                    selectedPaymentMethodId={selectedPaymentMethodId}
                    referenceText={referenceText}
                    referenceText2={referenceText2}
                    onFromAmountChange={setFromAmount}
                    onToAmountChange={setToAmount}
                    onFromCurrencyChange={setFromCurrency}
                    onToCurrencyChange={setToCurrency}
                    onPaymentMethodChange={setSelectedPaymentMethodId}
                    onReferenceTextChange={setReferenceText}
                    onReferenceText2Change={setReferenceText2}
                    onContinue={handleCalculatorComplete}
                    onBack={handleBack}
                    newCustomerMode={newCustomerMode}
                    initialShowKeyboard={true}
                  />
                )}
                {currentStep === 'schedule' && (
                  <ScheduleView
                    key="schedule"
                    direction={direction}
                    onConfirm={() => setCurrentStep('launchpad')}
                    onSendNow={() => setCurrentStep('launchpad')}
                    onBack={handleBack}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        </div>
      </div>

      {/* Flow Visualization Overlay */}
      {showFlowVisualization && (
        <FlowVisualization
          currentStep={currentStep}
          selectedRecipient={selectedRecipient}
          fromAmount={fromAmount}
          toAmount={toAmount}
          fromCurrency={fromCurrency}
          toCurrency={toCurrency}
          selectedPaymentMethodId={selectedPaymentMethodId}
          referenceText={referenceText}
          referenceText2={referenceText2}
          onClose={() => setShowFlowVisualization(false)}
          onNavigateToStep={(stepId, isNewCustomer) => {
            // Set new customer mode
            setNewCustomerMode(isNewCustomer);

            // Map stepId to actual step and navigate
            if (stepId === 'launchpad') {
              setCurrentStep('launchpad');
              setSelectedRecipient(null);
            } else if (stepId === 'recipient') {
              setCurrentStep('recipient');
            } else if (stepId === 'calculator-empty' || stepId === 'calculator-input' || stepId === 'calculator-review' || stepId === 'payment-method' || stepId === 'recipient-details' || stepId === 'new-customer-empty' || stepId === 'new-customer-input' || stepId === 'new-customer-review' || stepId === 'new-customer-payment') {
              // For any calculator variant, go to calculator
              setCurrentStep('calculator');

              // For new customer flow, set recipient to null
              if (isNewCustomer) {
                setSelectedRecipient(null);
                setSelectedPaymentMethodId('barclays-debit-gbp');
              }

              // Set appropriate amounts based on variant
              if (stepId === 'calculator-empty' || stepId === 'new-customer-empty') {
                setFromAmount('0');
                setToAmount('0');
              } else if (stepId === 'calculator-input' || stepId === 'calculator-review' || stepId === 'payment-method' || stepId === 'recipient-details' || stepId === 'new-customer-input' || stepId === 'new-customer-review' || stepId === 'new-customer-payment') {
                setFromAmount('250');
                setToAmount('339.70');
              }
            } else if (stepId === 'schedule') {
              setCurrentStep('schedule');
            }
          }}
        />
      )}
    </>
  );
}
